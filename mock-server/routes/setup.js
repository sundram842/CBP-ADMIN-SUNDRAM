/* Locations, lookups, notifications, terms and special days. */
const { startOfDay, endOfDay } = require('../schedule');
const {
  all,
  find,
  insert,
  fail,
  need,
  needTerm,
  person,
  termView,
} = require('../core');

const CREATED = { status: 201 };

const needLocation = (id) => need('locations', id, 'error_location_is_invalid');
const locationFields = (body) => ({
  displayName: body.city,
  slug: String(body.city).toLowerCase().replace(/\W+/g, '-'),
  streetName: [body.street, body.suite].filter(Boolean).join(', '),
  streetNumber: null,
  city: body.city,
  state: body.state,
  stateCode: null,
  postalCode: body.postalCode,
});

const checkDates = (from, to) => {
  if (!(new Date(from) < new Date(to))) fail('error_invalid_term_dates');
};

const needSpecialDay = (id) =>
  need('specialDays', id, 'error_special_day_not_found');
/** Upcoming published classes that fall on the requested days. */
const conflictsWith = ({ body, locationId }) =>
  all('classes').filter((item) => {
    const batch = find('batches', item.batchId);
    const start = new Date(item.from);
    return (
      item.status === 'yet_to_start' &&
      batch.status === 'published' &&
      (body.allLocations || batch.locationId === locationId) &&
      (!body.batchId || batch.id === Number(body.batchId)) &&
      start >= startOfDay(body.fromDate) &&
      start <= endOfDay(body.toDate)
    );
  });
const conflictView = (item) => ({
  batchId: item.batchId,
  batchName: find('batches', item.batchId).title,
  classId: item.id,
  classFromDate: item.from,
  classToDate: item.to,
  classInstructor: person(find('employees', item.instructorId)),
});

module.exports = (route) => {
  /* ------------------------- locations and lookups ---------------------- */

  route('get', 'locations', ({ headers }) =>
    all('locations').filter(
      (l) => !headers['fetch-active-location'] || l.status === 'active',
    ),
  );
  route('get', 'locations/details/:id', ({ params }) =>
    needLocation(params.id),
  );
  route('post', 'locations', ({ body }) =>
    insert('locations', {
      ...locationFields(body),
      status: 'active',
      country: 'United States',
      countryCode: 'US',
    }),
  );
  route('patch', 'locations/update-location', ({ user, body }) => {
    user.lastUsedLocation = needLocation(body.updateLocation).id;
    return { success: true };
  });
  route('put', 'locations/:id', ({ params, body }) =>
    Object.assign(needLocation(params.id), locationFields(body)),
  );

  route('get', 'lookup/states', () => all('states'));
  route('get', 'reasons/type/:type', ({ params }) =>
    all('reasons').filter((r) => r.reasonType === params.type && r.active),
  );

  route('get', 'notifications/count', () => ({
    count: all('notifications').filter((n) => !n.read).length,
  }));
  route('get', 'notifications', ({ query }) => {
    const offset = Number(query.offset) || 0;
    const limit = Number(query.limit) || 10;
    return all('notifications').slice(offset, offset + limit);
  });

  /* -------------------------------- terms ------------------------------- */

  route('get', 'terms', ({ query }) =>
    all('terms')
      .filter(
        (t) =>
          (!query.dateTo || new Date(t.from) <= endOfDay(query.dateTo)) &&
          (!query.dateFrom || new Date(t.to) >= new Date(query.dateFrom)),
      )
      .map(termView),
  );
  const createTerm = ({ body }) => {
    checkDates(body.from, body.to);
    const { id } = insert('terms', {
      code: `TERM${String(all('terms').length + 1).padStart(2, '0')}`,
      title: body.title,
      description: body.description,
      from: body.from,
      to: body.to,
      recurring: !!body.recurring,
      recurringStatus: '',
      payCycle: body.payCycle,
      status: 'active',
    });
    return { success: true, id };
  };
  route('post', 'terms', createTerm, CREATED);
  route('post', 'terms/verify-code', ({ body }) =>
    find('terms', body.code, 'code')
      ? fail('error_code_already_exists')
      : { success: true },
  );
  route('get', 'terms/:id', ({ params }) => termView(needTerm(params.id)));
  route('patch', 'terms/:id', ({ params, body }) => {
    const term = needTerm(params.id);
    ['title', 'description', 'payCycle'].forEach((key) => {
      if (body[key] !== undefined) term[key] = body[key];
    });
    return termView(term);
  });
  // Pay cycle; the body is the bare id.
  route('put', 'terms/:id', ({ params, body }) => {
    const term = needTerm(params.id);
    term.payCycle = Number(
      typeof body === 'object' ? body.payCycle ?? body.pay : body,
    );
    return termView(term);
  });
  route('patch', 'terms/:id/schedule', ({ params, body }) => {
    const term = needTerm(params.id);
    const from = body.from || term.from;
    const to = body.to || term.to;
    checkDates(from, to);
    return termView(Object.assign(term, { from, to }));
  });

  /* ----------------------------- special days --------------------------- */

  route('get', 'special-days', ({ locationId }) =>
    all('specialDays').filter(
      (d) => d.allLocations || d.locationId === locationId,
    ),
  );
  route('post', 'special-days/conflict-classes', (req) =>
    conflictsWith(req).map(conflictView),
  );
  route('post', 'special-days/conflict-batches', (req) => {
    const seen = new Map();
    conflictsWith(req).forEach((item) => {
      if (!seen.has(item.batchId)) seen.set(item.batchId, conflictView(item));
    });
    return [...seen.values()];
  });
  const createSpecialDay = ({ body, locationId }) =>
    insert('specialDays', {
      title: body.title,
      type: body.holidayType,
      source: 'manual',
      locationId,
      allLocations: !!body.allLocations,
      startDate: body.startDate,
      endDate: body.endDate || body.startDate,
      status: 'active',
    });
  route('post', 'special-days', createSpecialDay, CREATED);
  route('get', 'special-days/:id', ({ params }) => needSpecialDay(params.id));
  route('patch', 'special-days/:id', ({ params, body }) =>
    Object.assign(needSpecialDay(params.id), { title: body.title }),
  );
  route('patch', 'special-days/:id/enable', ({ params }) =>
    Object.assign(needSpecialDay(params.id), { status: 'active' }),
  );
  route('patch', 'special-days/:id/disable', ({ params }) =>
    Object.assign(needSpecialDay(params.id), { status: 'inactive' }),
  );
};
