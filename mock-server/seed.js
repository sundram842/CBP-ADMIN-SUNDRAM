/*
 * Builds mock-server/db.json. All people are fictional and all dates are
 * relative to the day it runs, so there are always past and upcoming classes.
 */
const fs = require('fs');
const path = require('path');
const { generateSlots } = require('./schedule');

const DB_FILE = path.join(__dirname, 'db.json');
const PASSWORD = 'Admin@123';

const uuid = (group, n) =>
  `${String(group).padStart(8, '0')}-0000-4000-8000-${String(n).padStart(12, '0')}`;

function buildDb() {
  const now = new Date();
  /** Date `days` from today at the given local time. */
  const at = (days, hours = 0, minutes = 0) => {
    const date = new Date(now);
    date.setDate(date.getDate() + days);
    date.setHours(hours, minutes, 0, 0);
    return date;
  };
  const iso = (...args) => at(...args).toISOString();

  const states = [
    ['CA', 'California'],
    ['CT', 'Connecticut'],
    ['FL', 'Florida'],
    ['NJ', 'New Jersey'],
    ['NY', 'New York'],
    ['PA', 'Pennsylvania'],
    ['TX', 'Texas'],
  ].map(([state_code, name], index) => ({ id: index + 1, state_code, name }));

  const locations = [
    ['Edison', 'edison', 100, 'Sample Plaza', '08817'],
    ['Parsippany', 'parsippany', 200, 'Example Avenue', '07054'],
    ['Basking Ridge', 'basking-ridge', 300, 'Demo Street', '07920'],
  ].map(([displayName, slug, streetNumber, streetName, postalCode], index) => ({
    id: index + 1,
    displayName,
    slug,
    status: 'active',
    streetNumber,
    streetName,
    city: displayName,
    state: 'New Jersey',
    stateCode: 'NJ',
    postalCode,
    country: 'United States',
    countryCode: 'US',
    latitude: '40.5187',
    longitude: '-74.4121',
  }));

  const address = (id, number, city = 'Edison') => ({
    id,
    street_number: number,
    street_name: 'Example Street',
    suite: null,
    city,
    state_code: 'NJ',
    postal_code: '08817',
    country_code: 'US',
    landmark: null,
  });

  // email prefix, first, last, gender, role, status, locations
  const employees = [
    ['admin', 'Alex', 'Morgan', 'female', 'tenant_admin', 'active', [1, 2, 3]],
    ['operator', 'Omar', 'Reed', 'male', 'tenant_operator', 'active', [1]],
    ['unassigned', 'Uma', 'Stone', 'female', 'tenant_operator', 'active', []],
    ['instructor', 'Ivy', 'Chen', 'female', 'tenant_instructor', 'active', [1]],
    ['marco', 'Marco', 'Silva', 'male', 'tenant_instructor', 'active', [1, 2]],
    ['priya', 'Priya', 'Nair', 'female', 'tenant_instructor', 'active', [1, 3]],
    ['newhire', 'Noah', 'Hill', 'male', 'tenant_instructor', 'register', [1]],
    ['former', 'Fay', 'Lane', 'female', 'tenant_instructor', 'inactive', [2]],
  ].map(([prefix, firstName, lastName, gender, role, status, locs], index) => ({
    id: uuid(1, index + 1),
    employeeCode: `EMP${String(index + 1).padStart(3, '0')}`,
    employmentId: `EMP${String(index + 1).padStart(3, '0')}`,
    title: gender === 'male' ? 'Mr' : 'Ms',
    email: `${prefix}@example.com`,
    password: PASSWORD,
    mustSetPassword: status === 'register',
    contactNumber: `(555)-010-${String(1000 + index)}`,
    firstName,
    lastName,
    displayName: null,
    dob: '1990-04-12T12:00:00.000Z',
    doj: '2022-01-10T12:00:00.000Z',
    gender,
    role,
    status,
    locations: locs,
    lastUsedLocation: locs[0] || 1,
    address: address(100 + index, 10 + index),
    createdAt: iso(-400),
    lastModifiedAt: iso(-30),
  }));
  const instructor = (n) => uuid(1, n);

  // first, last, gender, age, owner (index of the parent account)
  const customers = [
    ['Grace', 'Parker', 'female', 41, null],
    ['Liam', 'Parker', 'male', 12, 1],
    ['Ella', 'Parker', 'female', 9, 1],
    ['Daniel', 'Brooks', 'male', 38, null],
    ['Mia', 'Brooks', 'female', 14, 4],
    ['Sofia', 'Garcia', 'female', 27, null],
    ['Ethan', 'Wright', 'male', 22, null],
    ['Aisha', 'Khan', 'female', 35, null],
    ['Zara', 'Khan', 'female', 11, 8],
    ['Lucas', 'Meyer', 'male', 19, null],
    ['Chloe', 'Adams', 'female', 24, null],
    ['Henry', 'Cole', 'male', 30, null],
  ].map(([firstName, lastName, gender, age, owner], index) => ({
    id: uuid(2, index + 1),
    email: `${firstName}.${lastName}@example.com`.toLowerCase(),
    contactNumber: `(555)-020-${String(1000 + index)}`,
    firstName,
    lastName,
    displayName: null,
    gender,
    dob: `${now.getFullYear() - age}-01-01T12:00:00.000Z`,
    allergies: index % 4 === 1 ? 'Peanuts' : 'None',
    ownerId: owner ? uuid(2, owner) : null,
    status: 'active',
    address: address(200 + index, 20 + index),
    createdAt: iso(-200 + index),
  }));
  const customer = (n) => uuid(2, n);

  const terms = [
    ['TERM01', 'Previous Term', -190, -60],
    ['TERM02', 'Current Term', -42, 84],
    ['TERM03', 'Upcoming Term', 95, 210],
  ].map(([code, title, from, to], index) => ({
    id: index + 1,
    code,
    title,
    description: `${title} for all dance programs`,
    from: iso(from),
    to: iso(to),
    recurring: false,
    recurringStatus: '',
    payCycle: 1,
    status: 'active',
  }));

  const specialDays = [
    ['Studio Maintenance', 'public', 'manual', 10, 10, 1, false],
    ['Community Festival', 'national', 'system', 31, 32, 1, true],
    ['Founders Day', 'federal', 'system', -20, -20, 1, true],
  ].map(([title, type, source, from, to, locationId, allLocations], index) => ({
    id: index + 1,
    title,
    type,
    source,
    locationId,
    allLocations,
    startDate: iso(from),
    endDate: iso(to),
    status: 'active',
  }));

  const reasonTexts = {
    batch_cancellation: [
      'Instructor unavailable',
      'Venue issue',
      'Low enrollment',
    ],
    class_cancellation: [
      'Instructor unavailable',
      'Bad weather',
      'Venue issue',
    ],
    unpublish_batch: ['Schedule change', 'Created by mistake'],
    admin_reward: ['Class quality issue', 'Missed class', 'Loyalty bonus'],
  };
  const reasons = Object.entries(reasonTexts)
    .flatMap(([reasonType, list]) =>
      list.map((reason) => ({ reasonType, reason, active: true })),
    )
    .map((reason, index) => ({ id: index + 1, ...reason }));

  const age = (compareOperator, value) => ({
    key: 'age',
    compareOperator,
    value,
  });
  const WEEKDAYS = [2, 3, 4, 5, 6];
  // title, term, location, instructor, fee, capacity, status, start day, hour,
  // repeatOn (empty = daily), occurrences (0 = until term end), criteria
  const batchRows = [
    [
      'Ballet Basics',
      2,
      1,
      4,
      25,
      8,
      'published',
      -28,
      17,
      [2, 4],
      0,
      [age('greater_than', 5), age('less_than', 16)],
    ],
    ['Hip Hop Foundations', 2, 1, 5, 20, 12, 'published', -14, 10, [], 30, []],
    [
      'Contemporary Flow',
      2,
      1,
      6,
      30,
      10,
      'published',
      7,
      18,
      [3, 5],
      12,
      [age('greater_than', 16)],
    ],
    ['Salsa Social', 2, 1, 4, 22, 10, 'draft', 14, 19, [6], 6, []],
    ['Jazz Workshop', 2, 1, 5, 18, 15, 'unpublished', 12, 15, [7], 5, []],
    ['Tap Dance', 2, 2, 5, 21, 10, 'published', -7, 16, [2, 5], 14, []],
    ['Bollywood Beats', 2, 3, 6, 24, 10, 'published', -7, 11, WEEKDAYS, 15, []],
    ['Summer Showcase', 1, 1, 4, 20, 10, 'completed', -150, 17, [2, 4], 12, []],
    ['Ballroom Intensive', 3, 1, 6, 35, 8, 'draft', 100, 18, [2, 4], 10, []],
  ];

  const batches = [];
  const classes = [];
  const plans = [];
  batchRows.forEach((row, index) => {
    const [title, termId, locationId, teacher, fee, maxCapacity, status] = row;
    const [startDay, hour, repeatOn, occurrences, eligibilityCriteria] =
      row.slice(7);
    const id = index + 1;
    const term = terms[termId - 1];
    const recurringPattern = {
      id,
      from: iso(startDay, hour),
      to: iso(startDay, hour + 1, 30),
      interval: 3,
      neverEnd: false,
      endDate: occurrences ? null : term.to,
      endAfterOccurrences: occurrences || null,
      frequency: repeatOn.length ? 2 : 1,
      repeatEvery: 1,
      repeatOn,
    };
    const { slots, error } = generateSlots(
      { recurring: true, from: recurringPattern.from, recurringPattern },
      { termEnd: term.to, specialDays, locationId },
    );
    if (error) throw new Error(`Seed batch "${title}": ${error}`);
    const held = slots.filter((slot) => !slot.skipped);

    batches.push({
      id,
      batchCode: `B${String(id).padStart(3, '0')}`,
      title,
      description: `${title} taught in small groups`,
      termId,
      locationId,
      instructorId: instructor(teacher),
      feePerClass: fee,
      maxCapacity,
      status,
      visibility: status === 'published',
      recurring: true,
      from: held[0].from,
      to: held[held.length - 1].to,
      recurringPattern,
      eligibilityCriteria,
      allowEnrollmentDuringTenure: true,
      chargeForCompleteClasses: false,
      createdAt: iso(-200),
    });
    plans.push({
      planId: uuid(3, id),
      batchId: id,
      title: 'Current batch',
      default: true,
      applicableBatchIds: [],
      discountType: null,
      discountValue: 0,
      status: 'active',
    });
    held.forEach((slot, slotIndex) => {
      const ended = new Date(slot.to) < now;
      const started = new Date(slot.from) <= now;
      classes.push({
        id: 1001 + classes.length,
        batchId: id,
        classNumber: slotIndex + 1,
        from: slot.from,
        to: slot.to,
        instructorId: instructor(teacher),
        status: ended ? 'completed' : started ? 'ongoing' : 'yet_to_start',
        trialAllowed: slotIndex === 0,
      });
    });
  });
  plans.push({
    planId: uuid(3, 100),
    batchId: 1,
    title: 'Ballet + Contemporary',
    default: false,
    applicableBatchIds: [3],
    discountType: 'percentage',
    discountValue: 10,
    status: 'active',
  });

  // batch, customer, source
  const enrollments = [
    [1, 2, 'paid'],
    [1, 3, 'paid'],
    [1, 5, 'paid'],
    [1, 9, 'trial'],
    [2, 6, 'paid'],
    [2, 7, 'paid'],
    [2, 10, 'paid'],
    [2, 11, 'admin_allocated'],
    [3, 11, 'paid'],
    [3, 12, 'paid'],
    [6, 5, 'paid'],
    [6, 10, 'paid'],
    [7, 8, 'paid'],
    [7, 9, 'paid'],
    [8, 2, 'paid'],
    [8, 6, 'paid'],
  ].map(([batchId, student, source], index) => ({
    id: index + 1,
    batchId,
    studentId: customer(student),
    source,
    classId:
      source === 'trial'
        ? classes.find(
            (c) => c.batchId === batchId && c.status === 'yet_to_start',
          ).id
        : null,
    orderId: source === 'paid' ? uuid(4, index + 1) : null,
    createdAt: iso(-20 - index),
  }));

  const orders = enrollments
    .filter((enrollment) => enrollment.orderId)
    .map((enrollment) => {
      const batch = batches[enrollment.batchId - 1];
      const count = classes.filter((c) => c.batchId === batch.id).length;
      return {
        id: enrollment.orderId,
        orderReference: `ORD${String(enrollment.id).padStart(4, '0')}`,
        customerId: enrollment.studentId,
        batchId: batch.id,
        subTotal: batch.feePerClass * count,
        registrationFee: 25,
        status: 'succeeded',
        paidOn: enrollment.createdAt,
      };
    });

  const attendance = [];
  classes
    .filter((c) => c.status === 'completed')
    .forEach((c) =>
      enrollments
        .filter((e) => e.batchId === c.batchId && e.source !== 'trial')
        .forEach((e) =>
          attendance.push({
            id: attendance.length + 1,
            classId: c.id,
            studentId: e.studentId,
            attendanceStatus: (c.id + e.id) % 5 === 0 ? 'absent' : 'present',
            lastModifiedAt: c.to,
          }),
        ),
    );

  return {
    employees,
    customers,
    locations,
    states,
    terms,
    specialDays,
    reasons,
    batches,
    plans,
    classes,
    enrollments,
    waitlist: [
      { id: 1, batchId: 1, studentId: customer(10), createdAt: iso(-5) },
      { id: 2, batchId: 2, studentId: customer(12), createdAt: iso(-3) },
      { id: 3, batchId: 2, studentId: customer(8), createdAt: iso(-2) },
    ],
    attendance,
    orders,
    rewardTransactions: [
      [2, 50, 'credit', 'referral', -30],
      [2, 10, 'debit', 'order', -20],
      [6, 25, 'credit', 'adminReward', -12],
    ].map(([student, credits, transactionType, activity, day], index) => ({
      id: index + 1,
      userId: customer(student),
      credits,
      transactionType,
      activity,
      status: 'completed',
      notes: '',
      createdAt: iso(day),
    })),
    classUpdates: [
      {
        id: 1,
        classId: classes.find((c) => c.batchId === 2).id,
        title: 'Welcome',
        message: 'Please bring water and comfortable shoes.',
        instructorId: instructor(5),
        createdAt: iso(-14, 9),
      },
    ],
    notifications: [
      ['Liam Parker enrolled in Ballet Basics', false, -1],
      ['Contemporary Flow has been published', false, -2],
      ['Studio Maintenance was added as a special day', true, -4],
    ].map(([content, read, day], index) => ({
      id: index + 1,
      content,
      read,
      ctaText: null,
      ctaLink: null,
      createdAt: iso(day, 9),
    })),
  };
}

const writeDb = () =>
  fs.writeFileSync(DB_FILE, `${JSON.stringify(buildDb(), null, 2)}\n`);

module.exports = { DB_FILE, PASSWORD, writeDb };

if (require.main === module) {
  writeDb();
  console.log(`Mock data written to ${DB_FILE}`);
}
