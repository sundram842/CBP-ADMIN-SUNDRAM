/* Individual classes: schedule, attendance, updates, start/complete/cancel. */
const { cancelClass, reasonText, refundAsRewards } = require('../cancellation');
const {
  all,
  find,
  insert,
  fail,
  needBatch,
  needClass,
  needCustomer,
  needEmployee,
  nowIso,
  person,
  profile,
  classesOf,
  enrollmentsOf,
  attendeesOf,
  batchView,
  classView,
  enrollmentView,
  refundView,
  isInstructorBusy,
  customerView,
} = require('../core');

const CREATED = { status: 201 };
/** Batches whose classes appear on the schedule. */
const LIVE = ['published', 'completed', 'cancelled'];

module.exports = (route) => {
  route('get', 'classes/location', ({ query, user, locationId }) => {
    const from = query.dateFrom && new Date(query.dateFrom);
    const to = query.dateTo && new Date(query.dateTo);
    const instructorId =
      query.instructorId || (user.role === 'tenant_instructor' && user.id);
    return all('classes')
      .filter((item) => {
        const batch = find('batches', item.batchId);
        const start = new Date(item.from);
        return (
          LIVE.includes(batch.status) &&
          (instructorId
            ? item.instructorId === instructorId
            : batch.locationId === locationId) &&
          (!from || start >= from) &&
          (!to || start <= to)
        );
      })
      .sort((a, b) => a.from.localeCompare(b.from))
      .slice(0, Number(query.limit) || undefined)
      .map(classView);
  });
  // Despite the name the portal expects batches here.
  route('get', 'classes', ({ query, locationId }) =>
    all('batches')
      .filter(
        (b) =>
          b.locationId === locationId &&
          (!query.termId || b.termId === Number(query.termId)),
      )
      .map(batchView),
  );

  const notify = ({ body, user }) => {
    const item = needClass(body.classId);
    if (!attendeesOf(item).length) fail('error_class_students_not_found');
    return insert('classUpdates', {
      classId: item.id,
      title: body.title,
      message: body.message,
      instructorId: body.instructorId || user.id,
      createdAt: nowIso(),
    });
  };
  route('post', 'classes/notify', notify, CREATED);

  route('get', 'classes/eligible-instructors/:id', ({ params }) => {
    const item = needClass(params.id);
    return all('employees')
      .filter(
        (e) =>
          e.role === 'tenant_instructor' &&
          e.status === 'active' &&
          !isInstructorBusy(e.id, [item], item.batchId),
      )
      .map(profile);
  });
  route('patch', 'classes/trial/:id/enable', ({ params }) => {
    const item = needClass(params.id);
    if (item.trialAllowed) {
      fail('error_batch_first_class_already_trial_allowed');
    }
    item.trialAllowed = true;
    return { id: item.id };
  });

  /* ------------------------------- details ------------------------------ */

  route('get', 'classes/:id', ({ params }) => classView(needClass(params.id)));
  // With an `event-type` header this is the refund preview of a cancellation.
  route('get', 'classes/:id/students', ({ params, headers }) => {
    const item = needClass(params.id);
    const list = attendeesOf(item);
    return headers['event-type']
      ? refundView(list, [item])
      : list.map(enrollmentView);
  });
  route('get', 'classes/:id/student-details', ({ params, headers }) =>
    customerView(
      needCustomer(headers['impersonation-id']),
      needClass(params.id).batchId,
    ),
  );
  route('get', 'classes/:id/updates', ({ params }) =>
    all('classUpdates')
      .filter((u) => u.classId === Number(params.id))
      .map((u) => ({
        ...u,
        instructorDetails: person(find('employees', u.instructorId)),
      }))
      .reverse(),
  );

  /* ------------------------------ attendance ---------------------------- */

  route('get', 'classes/:id/attendance', ({ params }) =>
    all('attendance').filter((a) => a.classId === Number(params.id)),
  );
  route('post', 'classes/:id/attendance', ({ params, body, user }) => {
    const item = needClass(params.id);
    body.forEach(({ studentId, attendance }) => {
      const mark =
        all('attendance').find(
          (a) => a.classId === item.id && a.studentId === studentId,
        ) || insert('attendance', { classId: item.id, studentId });
      Object.assign(mark, {
        attendanceStatus: attendance,
        lastModifiedAt: nowIso(),
        lastModifiedBy: user.id,
      });
    });
    return { success: true };
  });

  /* ------------------------------- changes ------------------------------ */

  route('put', 'classes/:id/instructor', ({ params, body }) => {
    const item = needClass(params.id);
    item.instructorId = needEmployee(body.instructorId).id;
    return { id: item.id };
  });
  route('patch', 'classes/:id/start', ({ params, user }) => {
    const item = needClass(params.id);
    if (user.role === 'tenant_instructor' && item.instructorId !== user.id) {
      fail('error_invalid_instructor_id_to_start_class');
    }
    if (item.status !== 'yet_to_start') fail('error_class_already_started');
    item.status = 'ongoing';
    return { id: item.id };
  });
  route('patch', 'classes/:id/complete', ({ params }) => {
    const item = needClass(params.id);
    if (item.status !== 'ongoing') fail('error_class_not_started');
    item.status = 'completed';
    const isOpen = (c) => ['yet_to_start', 'ongoing'].includes(c.status);
    if (!classesOf(item.batchId).some(isOpen)) {
      find('batches', item.batchId).status = 'completed';
    }
    return { id: item.id };
  });
  route('patch', 'classes/:id/cancel', ({ params, body, user }) => {
    const item = needClass(params.id);
    if (item.status === 'cancelled') fail('error_class_already_cancelled');
    const reason = reasonText(body);
    if (body.refundType === 'reward') {
      const refunds = refundView(attendeesOf(item), [item]);
      refundAsRewards(refunds, 'classCancellation');
    }
    cancelClass(item, reason, user);
    return { id: item.id };
  });

  // The id is a batch id or a class id; `event-type` says which.
  route('get', 'classes/:id/bulk-item-notification-status', (req) => {
    const isBatch = req.headers['event-type'] === 'cancel_batch';
    const item = isBatch ? needBatch(req.params.id) : needClass(req.params.id);
    const batch = isBatch ? item : find('batches', item.batchId);
    const list = isBatch ? enrollmentsOf(batch.id) : attendeesOf(item);
    if (!list.length) fail('error_job_details_not_found');
    const nameOf = (e) => {
      const { firstName, lastName } = find('customers', e.studentId);
      return `${firstName} ${lastName}`;
    };
    const paid = list.filter((e) => e.source === 'paid');
    return {
      id: item.id,
      batchId: batch.id,
      title: batch.title,
      from: item.from,
      to: item.to,
      status: item.status,
      cancelledReason: item.cancelledReason,
      cancelledBy: item.cancelledBy,
      cancelledAt: item.cancelledAt,
      trialClassStudents: list.filter((e) => e.source === 'trial').length,
      totalExpectedStudents: list.length,
      bulkRefundJobDetails: paid.map((e) => ({
        refundStatus: 'completed',
        studentName: nameOf(e),
      })),
      bulkEmailJobDetails: list.map((e) => ({
        emailStatus: 'completed',
        studentName: nameOf(e),
      })),
      totalRefundStudents: paid.length,
      successfullyRefundedStudents: paid.length,
      totalEmailStudents: list.length,
      successfullyEmaStudents: list.length, // key as the portal reads it
    };
  });
};
