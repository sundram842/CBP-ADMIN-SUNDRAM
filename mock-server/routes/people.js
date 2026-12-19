/* Login, permissions, employees, students, rewards and orders. */
const crypto = require('crypto');
const { PASSWORD } = require('../seed');
const { ACTIONS, isReadOnly } = require('../permissions');
const {
  all,
  find,
  insert,
  fail,
  need,
  needBatch,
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
  batchView,
  batchesTaughtBy,
  signedCredits,
  rewardBalance,
  creditReward,
  customerView,
  orderView,
} = require('../core');

const OTP = '12345';
const OPEN = { open: true };
const STRONG = /^(?=.*[A-Z])(?=.*[a-z])(?=.*\d)(?=.*[#?!@$%^&*-]).{8,}$/;

const byEmail = (email) =>
  all('employees').find(
    (e) =>
      e.email ===
      String(email || '')
        .trim()
        .toLowerCase(),
  );
const canLogIn = (user) => !!user && user.status !== 'inactive';
const asList = (value) => (value ? [].concat(value) : []);

const actionsFor = (role) => {
  if (role !== 'tenant_instructor') return ACTIONS;
  return {
    batch: ACTIONS.batch.filter(isReadOnly),
    term: ACTIONS.term.filter(isReadOnly),
    class: ACTIONS.class.filter(
      (name) => !/CancelClass|UpdateClassInstructor|TrialClass/.test(name),
    ),
    reward: [],
  };
};

const ATTENDED = { cancelled: 'cancelled', yet_to_start: 'yet to start' };
const attendanceRows = (studentId, batchId) =>
  classesOf(Number(batchId)).map((item) => {
    const mark = all('attendance').find(
      (a) => a.classId === item.id && a.studentId === studentId,
    );
    return {
      classId: item.id,
      fromDate: item.from,
      endDate: item.to,
      attended:
        ATTENDED[item.status] || (mark ? mark.attendanceStatus : 'not marked'),
      cancelledReason: item.cancelledReason || null,
    };
  });

const employeeFields = (body, current = {}) => {
  const { address = {} } = body;
  return {
    title: body.title,
    email: String(body.email || current.email).toLowerCase(),
    contactNumber: body.mobile,
    firstName: body.firstName,
    lastName: body.lastName,
    displayName: body.displayName || null,
    dob: body.dob,
    doj: body.dateOfJoin,
    gender: body.gender,
    role: body.role || current.role,
    address: {
      ...current.address,
      street_name: address.streetName,
      suite: address.suite,
      city: address.city,
      state_code: address.stateCode,
      postal_code: address.postalCode,
    },
    lastModifiedAt: nowIso(),
  };
};
const checkEmailFree = (email, id) => {
  const other = email && byEmail(email);
  if (other && other.id !== id) {
    fail('error_user_email_already_exists_for_tenant');
  }
};

const needOrder = (id) => need('orders', id, 'error_order_id_invalid');
const comment = (name, title) => ({ name, title, type: 'comment' });
const dropdown = (name, title) => ({
  name,
  title: { en: title },
  type: 'member_dropdown',
});
const ENROLLMENT_PAGES = [
  {
    type: 'medical_details',
    title: 'Medical Details',
    elements: [
      {
        type: 'panel',
        title: 'Please fill in the details',
        elements: [
          comment('allergies-comment', 'Any allergies'),
          comment('medical-history-comment', 'Medical history'),
        ],
      },
    ],
  },
  {
    type: 'guardian_dropdown',
    title: 'Guardians',
    elements: [
      {
        name: 'referralPanel',
        type: 'panel',
        elements: [
          dropdown('guardian1', 'Guardian 1'),
          dropdown('guardian2', 'Guardian 2'),
          dropdown('emergencyContact', 'Emergency Contact'),
        ],
      },
    ],
  },
];

module.exports = (route) => {
  /* ------------------------------- auth -------------------------------- */

  const checkEmail = ({ body }) =>
    canLogIn(byEmail(body.email))
      ? { success: true }
      : { success: false, message: 'error_invalid_email' };
  route('post', 'auth/check-email', checkEmail, OPEN);

  const login = ({ body }) => {
    const user = byEmail(body.email);
    if (!canLogIn(user)) fail('error_invalid_email');
    if (user.password !== body.password) fail('error_password_does_not_match');
    return sessionView(user);
  };
  route('post', 'auth/login', login, OPEN);

  // The portal reads this one response without unwrapping `data`.
  const refresh = ({ body }) =>
    sessionView(
      readToken(body.refreshToken, 'refresh') ||
        fail('error_invalid_token', 401),
    );
  route('post', 'auth/refresh-token', refresh, { open: true, bare: true });
  route('post', 'auth/logout', () => ({ success: true }), OPEN);

  const forgotPassword = ({ body }) => {
    const user = byEmail(body.email);
    if (!canLogIn(user)) fail('error_email_invalid');
    user.otpVerified = false;
    console.log(`[mock] password reset code for ${user.email}: ${OTP}`);
    return { success: true, token: createToken(user.id, 'reset').token };
  };
  route('post', 'auth/forgot-password', forgotPassword, OPEN);

  const verifyOtp = (req) => {
    const user = readToken(bearer(req), 'reset') || fail('jwt expired');
    if (String(req.body.otp) !== OTP) fail('error_otp_is_invalid');
    user.otpVerified = true;
    return { success: true };
  };
  route('post', 'auth/verify-otp', verifyOtp, OPEN);

  // Reached from a first login (invited) or from the forgot-password flow.
  const setPassword = (req) => {
    const invited = readToken(bearer(req), 'password');
    const user =
      invited || readToken(bearer(req), 'reset') || fail('jwt expired');
    if (!invited && !user.otpVerified) fail('error_otp_not_verified');
    if (!STRONG.test(req.body.password)) fail('error_invalid_password');
    Object.assign(user, {
      password: req.body.password,
      mustSetPassword: false,
      otpVerified: false,
      status: user.status === 'register' ? 'active' : user.status,
    });
    return { success: true };
  };
  route('post', 'auth/password', setPassword, OPEN);

  route('post', 'auth/change-password', ({ user, body }) => {
    if (user.password !== body.oldPassword) {
      fail('error_old_password_does_not_match');
    }
    if (body.oldPassword === body.newPassword) {
      fail('error_new_password_must_not_be_same_as_old');
    }
    user.password = body.newPassword;
    return sessionView(user);
  });

  /* -------------------------- users and students ------------------------ */

  route('get', 'permissions', ({ user }) => ({
    role: user.role,
    userId: user.id,
    actions: actionsFor(user.role),
  }));
  route('get', 'users/details', ({ user }) => userView(user));
  route('get', 'users/me', ({ user }) => ({
    id: user.id,
    first_name: user.firstName,
    last_name: user.lastName,
    mobile_number: user.contactNumber,
    email: user.email,
    role: user.role,
  }));
  route('get', 'users/connected-users', ({ query }) =>
    all('customers')
      .filter((c) => c.id !== query.excludeUsers)
      .map(profile),
  );

  route('get', 'users', ({ query, locationId }) => {
    const batchIds =
      query.batchIds && String(query.batchIds).split(',').map(Number);
    return all('customers')
      .map((customer) => ({
        customer,
        batches: all('enrollments')
          .filter((e) => e.studentId === customer.id && e.source !== 'trial')
          .map((e) => find('batches', e.batchId))
          .filter((batch) => batch.locationId === locationId),
      }))
      .filter(({ batches }) =>
        batchIds
          ? batches.some((b) => batchIds.includes(b.id))
          : batches.length > 0,
      )
      .map(({ customer, batches }) => ({
        ...person(customer),
        studentId: customer.id,
        age: ageOf(customer.dob),
        email: customer.email,
        status: customer.status,
        enrolledBatchesCount: batches.length,
      }));
  });

  // Feeds the reward form, which offers classes the student missed out on.
  route('get', 'users/:id/student-attendance', ({ params, query }) =>
    attendanceRows(params.id, query.batchId).filter((row) =>
      ['absent', 'cancelled'].includes(row.attended),
    ),
  );
  // Called with a batch id despite the path.
  route('get', 'classes/:batchId/student-attendence', ({ params, headers }) =>
    attendanceRows(headers['impersonation-id'], params.batchId),
  );

  route('get', 'customers/:id', ({ params }) =>
    customerView(needCustomer(params.id)),
  );
  route('get', 'customers/:id/enrollments', ({ params }) =>
    all('orders')
      .filter((o) => o.customerId === params.id)
      .map(orderView),
  );

  /* ------------------------------- rewards ------------------------------ */

  route('get', 'rewards/summary', ({ headers }) => {
    const { id } = needCustomer(headers['impersonation-id']);
    return { userId: id, creditPoints: rewardBalance(id) };
  });
  route('get', 'rewards/transactions', ({ headers }) => {
    const { id } = needCustomer(headers['impersonation-id']);
    let balance = 0;
    return all('rewardTransactions')
      .filter((item) => item.userId === id)
      .sort((a, b) => a.createdAt.localeCompare(b.createdAt))
      .map((item) => {
        balance = money(balance + signedCredits(item));
        return { ...item, value: item.credits, postTransactionUnits: balance };
      })
      .reverse();
  });
  route('post', 'rewards/:id/calculate-rewards', ({ body }) => {
    const { feePerClass } = needBatch([].concat(body.batchId)[0]);
    const noOfClasses = (body.classIds || []).length || body.noOfClasses || 0;
    return {
      noOfClasses,
      feePerClass,
      totalReward: money(noOfClasses * feePerClass),
    };
  });
  route('post', 'rewards/:id', ({ params, body }) => {
    const { id } = needCustomer(params.id);
    const reason = find('reasons', body.rewardReasonId);
    const notes = reason ? reason.reason : body.rewardReason;
    return creditReward(id, body.totalRewards, 'adminReward', notes);
  });

  /* ------------------------------- orders ------------------------------- */

  route('get', 'orders/:id', ({ params }) => orderView(needOrder(params.id)));
  route('get', 'orders/:id/enrollment-questions', ({ params }) => ({
    orderId: needOrder(params.id).id,
    enrollmentQuestions: { pages: ENROLLMENT_PAGES },
  }));
  route('get', 'orders/:id/enrollment-answers', ({ params }) => {
    const order = needOrder(params.id);
    const customer = find('customers', order.customerId);
    const others = all('customers').filter((c) => c.id !== customer.id);
    const guardian = find('customers', customer.ownerId) || others[0];
    const contact = others.find((c) => c.id !== guardian.id);
    const answer = (user, relation, isEmergencyContact) => ({
      ...profile(user),
      age: ageOf(user.dob),
      relation,
      isEmergencyContact,
      address: user.address,
    });
    return {
      orderId: order.id,
      medicalAllergies: customer.allergies,
      medicalHistory: 'None',
      enrollmentAnswers: [
        answer(guardian, 'guardian1', false),
        answer(contact, 'emergencyContact', true),
      ],
    };
  });

  /* ------------------------------ employees ----------------------------- */

  route('get', 'employees', ({ query }) => {
    const statuses = asList(query.status);
    const roles = asList(query.role);
    return all('employees')
      .filter(
        (e) =>
          (!statuses.length || statuses.includes(e.status)) &&
          (!roles.length || roles.includes(e.role)),
      )
      .map(employeeView);
  });

  const register = ({ body, locationId }) => {
    checkEmailFree(body.email);
    const code = `EMP${String(all('employees').length + 1).padStart(3, '0')}`;
    return employeeView(
      insert('employees', {
        id: crypto.randomUUID(),
        employeeCode: code,
        employmentId: code,
        ...employeeFields(body),
        password: body.password || PASSWORD,
        mustSetPassword: true,
        status: 'register',
        locations: body.role === 'tenant_operator' ? [] : [locationId],
        lastUsedLocation: locationId,
        createdAt: nowIso(),
      }),
    );
  };
  route('post', 'employees/register', register, { status: 201 });

  route('get', 'employees/:id', ({ params }) =>
    employeeView(needEmployee(params.id)),
  );
  route('put', 'employees/:id', ({ params, body }) => {
    const employee = needEmployee(params.id);
    checkEmailFree(body.email, employee.id);
    Object.assign(employee, employeeFields(body, employee));
    return { success: true, id: employee.id };
  });
  // Assigns locations.
  route('patch', 'employees/:id', ({ params, body }) => {
    const employee = needEmployee(params.id);
    const locations = (body.locations || []).map(Number);
    if (locations.some((id) => !find('locations', id))) {
      fail('error_invalid_locations');
    }
    employee.locations = locations;
    if (locations.length && !locations.includes(employee.lastUsedLocation)) {
      [employee.lastUsedLocation] = locations;
    }
    return { success: true, id: employee.id };
  });

  route('patch', 'employees/:id/disable', ({ params }) => {
    const employee = needEmployee(params.id);
    employee.status = 'inactive';
    return { success: true, id: employee.id };
  });
  route('patch', 'employees/:id/enable', ({ params }) => {
    const employee = needEmployee(params.id);
    employee.status = employee.mustSetPassword ? 'register' : 'active';
    return { success: true, id: employee.id };
  });
  route('get', 'employees/:id/disable-preview', ({ params }) =>
    batchesTaughtBy(needEmployee(params.id).id)
      .filter((b) => !['completed', 'cancelled'].includes(b.status))
      .map(batchView),
  );
};
