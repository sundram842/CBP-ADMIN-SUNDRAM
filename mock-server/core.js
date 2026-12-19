/* Data access, tokens and response shapes shared by the mock routes. */
const crypto = require('crypto');
const fs = require('fs');
const jsonServer = require('json-server');
const { DB_FILE, writeDb } = require('./seed');
const { startOfDay, endOfDay } = require('./schedule');

const TOKEN_DAYS = 30;
const SECRET = 'local-mock-only';

if (!fs.existsSync(DB_FILE)) writeDb();
const dbRouter = jsonServer.router(DB_FILE);
const { db } = dbRouter;

/* ------------------------------- helpers -------------------------------- */

const all = (name) => db.get(name).value();
const find = (name, id, key = 'id') =>
  all(name).find((item) => String(item[key]) === String(id));
const nextId = (name) =>
  Math.max(0, ...all(name).map((item) => Number(item.id) || 0)) + 1;
const insert = (name, item) => {
  const row = item.id ? item : { id: nextId(name), ...item };
  all(name).push(row);
  return row;
};
const removeWhere = (name, predicate) =>
  db
    .set(
      name,
      all(name).filter((item) => !predicate(item)),
    )
    .value();

class ApiError extends Error {
  constructor(status, code) {
    super(code);
    this.status = status;
  }
}
const fail = (code, status = 400) => {
  throw new ApiError(status, code);
};
const need = (name, id, code) => find(name, id) || fail(code, 404);
const needBatch = (id) => need('batches', id, 'error_batch_not_found');
const needClass = (id) => need('classes', id, 'error_class_not_found');
const needTerm = (id) => need('terms', id, 'error_term_not_found');
const needCustomer = (id) => need('customers', id, 'error_invalid_user_id');
const needEmployee = (id) => need('employees', id, 'error_invalid_user_id');

const nowIso = () => new Date().toISOString();
const money = (value) => Math.round(value * 100) / 100;
const ageOf = (dob) => new Date().getFullYear() - new Date(dob).getFullYear();

/* -------------------------------- tokens -------------------------------- */

const b64 = (value) => Buffer.from(value).toString('base64url');
const sign = (text) =>
  crypto.createHmac('sha256', SECRET).update(text).digest('base64url');

function createToken(userId, use) {
  const expires = new Date(Date.now() + TOKEN_DAYS * 24 * 60 * 60 * 1000);
  const head = b64(JSON.stringify({ alg: 'HS256', typ: 'JWT' }));
  const body = b64(
    JSON.stringify({ sub: userId, use, exp: Math.floor(expires / 1000) }),
  );
  const text = `${head}.${body}`;
  return { token: `${text}.${sign(text)}`, expires: expires.toISOString() };
}

/** The employee a token belongs to, or null if it is not valid for `use`. */
function readToken(token, use) {
  const [head, body, signature] = String(token || '').split('.');
  if (!body || signature !== sign(`${head}.${body}`)) return null;
  const payload = JSON.parse(Buffer.from(body, 'base64url').toString());
  if (payload.use !== use || payload.exp * 1000 < Date.now()) return null;
  return find('employees', payload.sub) || null;
}

// The portal's refresh path sends "Bearer<token>" without a space.
const bearer = (req) =>
  (req.headers.authorization || '').replace(/^Bearer\s*/, '');

const sessionView = (user) => ({
  userId: user.id,
  isFirstTimeLogin: !!user.mustSetPassword,
  tokens: user.mustSetPassword
    ? { employeeSetPasswordToken: createToken(user.id, 'password') }
    : {
        access: createToken(user.id, 'access'),
        refresh: createToken(user.id, 'refresh'),
      },
});

/* --------------------------------- people ------------------------------- */

const person = (user) =>
  user && {
    id: user.id,
    firstName: user.firstName,
    lastName: user.lastName,
    displayName: user.displayName,
  };
const profile = (user) =>
  user && {
    ...person(user),
    email: user.email,
    mobile: user.contactNumber,
    contactNumber: user.contactNumber,
    gender: user.gender,
    dob: user.dob,
  };

const userView = (user) => {
  const last = find('locations', user.lastUsedLocation);
  return {
    ...profile(user),
    role: user.role,
    location: user.locations[0],
    isEmailVerified: true,
    isPrimary: true,
    isStudent: false,
    lastModifiedAt: user.lastModifiedAt,
    lastUsedLocation: last && { id: last.id, displayName: last.displayName },
  };
};

const employeeView = (user) => {
  const {
    password,
    mustSetPassword,
    otpVerified,
    locations,
    lastUsedLocation,
    ...rest
  } = user;
  return {
    ...rest,
    location: locations[0],
    employeeLocations: locations.map((id) => find('locations', id)),
  };
};

/* --------------------------- batches and classes ------------------------ */

const classesOf = (batchId) =>
  all('classes').filter((item) => item.batchId === batchId);
const enrollmentsOf = (batchId) =>
  all('enrollments').filter((item) => item.batchId === batchId);
const membersOf = (batchId) =>
  enrollmentsOf(batchId).filter((item) => item.source !== 'trial');
/** Members attend every class of the batch; trial students only one. */
const attendeesOf = (item) =>
  enrollmentsOf(item.batchId).filter(
    (e) => e.source !== 'trial' || e.classId === item.id,
  );

const planView = (plan, batch) => {
  const applicableBatches = plan.applicableBatchIds
    .map((id) => find('batches', id))
    .filter(Boolean);
  const basePrice = [batch, ...applicableBatches].reduce(
    (sum, item) => sum + item.feePerClass * classesOf(item.id).length,
    0,
  );
  const value = Number(plan.discountValue) || 0;
  const discount =
    plan.discountType === 'percentage' ? (basePrice * value) / 100 : value;
  return {
    ...plan,
    applicableBatches: applicableBatches.map((item) => ({
      batchId: item.id,
      title: item.title,
      code: item.batchCode,
      status: item.status,
    })),
    basePrice: money(basePrice),
    finalPrice: money(Math.max(0, basePrice - discount)),
    classStartDate: batch.from,
    classEndDate: batch.to,
  };
};
const plansOf = (batch) =>
  all('plans')
    .filter((plan) => plan.batchId === batch.id)
    .map((plan) => planView(plan, batch));

const batchView = (batch) => {
  const term = find('terms', batch.termId);
  return {
    ...batch,
    feePerClass: `$${batch.feePerClass.toFixed(2)}`,
    term: term && { id: term.id, code: term.code, title: term.title },
    location: find('locations', batch.locationId),
    instructor: person(find('employees', batch.instructorId)),
    plans: plansOf(batch),
    studentsCount: membersOf(batch.id).length,
    classesCount: classesOf(batch.id).length,
  };
};

const classView = (item) => {
  const batch = find('batches', item.batchId);
  const attendees = attendeesOf(item);
  const trial = attendees.filter((e) => e.source === 'trial').length;
  const marks = all('attendance').filter((a) => a.classId === item.id);
  const absent = marks.filter((a) => a.attendanceStatus === 'absent').length;
  return {
    ...item,
    title: batch.title,
    description: batch.description,
    location: find('locations', batch.locationId),
    instructor: person(find('employees', item.instructorId)),
    eligibilityCriteria: batch.eligibilityCriteria,
    totalExpectedStudents: attendees.length,
    classEnrollments: {
      totalEnrollments: attendees.length,
      trialEnrollments: trial,
      paidEnrollments: attendees.length - trial,
    },
    classAttendence: {
      absentStudents: absent,
      presentStudents: marks.length - absent,
    },
    classNotifications: all('classUpdates').filter((u) => u.classId === item.id)
      .length,
    isTrialAllowed: !!item.trialAllowed,
    trialClass: !!item.trialAllowed,
  };
};

const enrollmentView = (enrollment) => {
  const order = enrollment.orderId && {
    id: enrollment.orderId,
    createdAt: enrollment.createdAt,
    plan: plansOf(find('batches', enrollment.batchId))[0],
  };
  const student = find('customers', enrollment.studentId);
  return {
    ...profile(student),
    source: enrollment.source,
    allocationStatus: 'allocated',
    unPaid: enrollment.source === 'admin_allocated',
    // The portal reads the order from `plan` when `orderDetails` is set.
    ...(order && { orderDetails: order, plan: order }),
    createdAt: enrollment.createdAt,
    createdBy: person(student),
  };
};

/** Students affected by cancelling `items`, with what each would get back. */
const refundView = (enrollments, items) => {
  const open = items.filter((item) => item.status === 'yet_to_start').length;
  const students = enrollments.map((enrollment) => {
    const { feePerClass } = find('batches', enrollment.batchId);
    return {
      ...enrollmentView(enrollment),
      refundAmount:
        enrollment.source === 'paid' ? money(feePerClass * open) : 0,
    };
  });
  const trial = enrollments.filter((e) => e.source === 'trial').length;
  return {
    enrolledStudentResponse: students,
    trialEnrollments: trial,
    paidEnrollments: enrollments.length - trial,
    totalEnrollments: enrollments.length,
    totalRefundAmount: money(
      students.reduce((sum, student) => sum + student.refundAmount, 0),
    ),
  };
};

const termView = (term) => {
  const now = new Date();
  let runningStatus = 'inprogress';
  if (term.status === 'cancelled') runningStatus = 'cancelled';
  else if (endOfDay(term.to) < now) runningStatus = 'completed';
  else if (startOfDay(term.from) > now) runningStatus = 'upcoming';
  return {
    ...term,
    runningStatus,
    // Shown as "#Published Classes".
    numberOfBatches: all('batches').filter(
      (b) =>
        b.termId === term.id && ['published', 'completed'].includes(b.status),
    ).length,
  };
};

const batchesTaughtBy = (id) =>
  all('batches').filter(
    (b) =>
      b.instructorId === id ||
      classesOf(b.id).some((item) => item.instructorId === id),
  );
const overlaps = (a, b) => a.from < b.to && b.from < a.to;
/** Upcoming published classes of one instructor, outside `batchId`. */
const isInstructorBusy = (instructorId, items, batchId) =>
  all('classes').some(
    (other) =>
      other.instructorId === instructorId &&
      other.batchId !== batchId &&
      other.status === 'yet_to_start' &&
      find('batches', other.batchId).status === 'published' &&
      items.some((item) => overlaps(item, other)),
  );
const meetsCriteria = (customer, criteria) => {
  const matches = (c) => {
    if (c.key === 'gender') return customer.gender === c.value;
    const age = ageOf(customer.dob);
    return c.compareOperator === 'less_than'
      ? age < Number(c.value)
      : age > Number(c.value);
  };
  const ages = criteria.filter((c) => c.key === 'age');
  const genders = criteria.filter((c) => c.key === 'gender');
  return ages.every(matches) && (!genders.length || genders.some(matches));
};

/* -------------------------- customers and rewards ----------------------- */

const signedCredits = (item) =>
  (item.transactionType === 'debit' ? -1 : 1) * item.credits;
const rewardBalance = (userId) =>
  all('rewardTransactions')
    .filter((item) => item.userId === userId)
    .reduce((sum, item) => sum + signedCredits(item), 0);
const creditReward = (userId, credits, activity, notes = '') =>
  insert('rewardTransactions', {
    userId,
    credits: money(Number(credits)),
    transactionType: 'credit',
    activity,
    status: 'completed',
    notes,
    createdAt: nowIso(),
  });

const customerView = (customer, batchId) => {
  const attended = (item) =>
    all('attendance').some(
      (a) =>
        a.classId === item.id &&
        a.studentId === customer.id &&
        a.attendanceStatus === 'present',
    );
  const [first] = all('enrollments')
    .filter((e) => e.studentId === customer.id)
    .sort((a, b) => a.createdAt.localeCompare(b.createdAt));
  const items = batchId ? classesOf(batchId) : [];
  return {
    ...profile(customer),
    allergies: customer.allergies,
    address: customer.address,
    age: ageOf(customer.dob),
    rewards: rewardBalance(customer.id),
    memberCreatedAt: customer.createdAt,
    firstEnrolledOn: first && first.createdAt,
    currentBatchTotalClasses: items.length,
    currentBatchAttendedClasses: items.filter(attended).length,
    currentBatchRemainingClasses: items.filter(
      (item) => item.status === 'yet_to_start',
    ).length,
    previousBatchTotalClasses: 0,
    previousBatchAttendedClasses: 0,
  };
};

const orderView = (order) => {
  const batch = find('batches', order.batchId);
  const customer = find('customers', order.customerId);
  const owner = find('customers', customer.ownerId) || customer;
  return {
    id: order.id,
    status: order.status,
    orderReference: order.orderReference,
    paidOn: order.paidOn,
    customer: profile(customer),
    owner: profile(owner),
    items: [
      {
        id: batch.id,
        batchId: batch.id,
        title: batch.title,
        code: batch.batchCode,
        itemType: 'batch',
        basePrice: String(order.subTotal),
        finalPrice: String(order.subTotal),
        default: true,
        plan: plansOf(batch)[0],
      },
      {
        id: 0,
        batchId: null,
        title: 'Registration Fee',
        itemType: 'registration',
        basePrice: String(order.registrationFee),
        finalPrice: String(order.registrationFee),
        default: false,
        plan: null,
      },
    ],
    rewardPoints: 0,
    rewardsValue: 0,
    paymentDetails: { status: order.status },
    priceBreakUp: {
      subTotal: order.subTotal,
      discountAmount: 0,
      registrationFee: order.registrationFee,
      taxAmount: 0,
      discounts: [],
      totalPrice: money(order.subTotal + order.registrationFee),
    },
  };
};

module.exports = {
  db,
  dbRouter,
  all,
  find,
  nextId,
  insert,
  removeWhere,
  ApiError,
  fail,
  need,
  needBatch,
  needClass,
  needTerm,
  needCustomer,
  needEmployee,
  nowIso,
  money,
  ageOf,
  createToken,
  readToken,
  bearer,
  sessionView,
  person,
  profile,
  userView,
  employeeView,
  classesOf,
  enrollmentsOf,
  membersOf,
  attendeesOf,
  plansOf,
  batchView,
  classView,
  enrollmentView,
  refundView,
  termView,
  batchesTaughtBy,
  overlaps,
  isInstructorBusy,
  meetsCriteria,
  signedCredits,
  rewardBalance,
  creditReward,
  customerView,
  orderView,
};
