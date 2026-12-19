/* Batches: creation, scheduling, plans, enrollments, publish and cancel. */
const crypto = require('crypto');
const { generateSlots } = require('../schedule');
const { cancelClass, reasonText, refundAsRewards } = require('../cancellation');
const {
  all,
  find,
  nextId,
  insert,
  removeWhere,
  fail,
  needBatch,
  needClass,
  needTerm,
  needCustomer,
  needEmployee,
  nowIso,
  person,
  profile,
  classesOf,
  enrollmentsOf,
  membersOf,
  plansOf,
  batchView,
  classView,
  enrollmentView,
  refundView,
  batchesTaughtBy,
  overlaps,
  isInstructorBusy,
  meetsCriteria,
} = require('../core');

const CREATED = { status: 201 };
const CLOSED = ['completed', 'cancelled'];

const toNumber = (value) => Number(String(value).replace(/[$,]/g, ''));
const durationOf = (slot) => new Date(slot.to) - new Date(slot.from);

/* ------------------------------- scheduling ----------------------------- */

const slotsFor = (frequency, termEnd, locationId, fallbackDuration) => {
  const { slots, error } = generateSlots(frequency, {
    termEnd,
    specialDays: all('specialDays'),
    locationId,
    fallbackDuration,
  });
  return error ? fail(error) : slots;
};

/** Replaces a batch's classes with the given slots, minus skipped ones. */
const scheduleClasses = (batch, slots) => {
  const held = slots.filter((slot) => !slot.skipped);
  if (!held.length) fail('error_batch_start_date_not_valid');
  removeWhere('classes', (item) => item.batchId === batch.id);
  held.forEach((slot, index) =>
    insert('classes', {
      batchId: batch.id,
      classNumber: index + 1,
      from: slot.from,
      to: slot.to,
      instructorId: batch.instructorId,
      status: 'yet_to_start',
      trialAllowed: index === 0,
    }),
  );
  Object.assign(batch, { from: held[0].from, to: held[held.length - 1].to });
};

const patternOf = (body, duration) =>
  body.recurring
    ? {
        ...body.recurringPattern,
        from: body.from,
        to: new Date(new Date(body.from).getTime() + duration).toISOString(),
        endDate: body.recurringPattern.endDate || null,
        endAfterOccurrences: body.recurringPattern.endAfterOccurrences || null,
      }
    : null;

const frequencySlots = (batch, body) => {
  if (batch.status === 'published') {
    fail('cannot_update_published_batch_frequency');
  }
  return slotsFor(
    body,
    needTerm(batch.termId).to,
    batch.locationId,
    batch.recurringPattern && durationOf(batch.recurringPattern),
  );
};

/* -------------------------------- others -------------------------------- */

const addPlan = (batchId, body) => {
  const plan = {
    planId: crypto.randomUUID(),
    batchId,
    title: body.title,
    default: !!body.default,
    applicableBatchIds: (body.applicableBatchIds || []).map(Number),
    discountType: body.discountType || null,
    discountValue: Number(body.discountValue) || 0,
    status: 'active',
  };
  all('plans').push(plan); // keyed by planId, so `insert` does not apply
  return plan;
};
const checkApplicable = (ids = []) => {
  if (ids.some((id) => !find('batches', id))) {
    fail('error_invalid_applicableBatchIds');
  }
};

/** The requested criteria, unless they would exclude enrolled students. */
const checkCriteria = (batch, body) => {
  const criteria = body.eligibilityCriteria || [];
  const excluded = enrollmentsOf(batch.id).some(
    (e) => !meetsCriteria(find('customers', e.studentId), criteria),
  );
  if (excluded && !body.override) {
    fail('error_existing_enrollments_not_matched');
  }
  return criteria;
};

const cancelBatch = (batch, body, user) => {
  const reason = reasonText(body);
  const open = classesOf(batch.id).filter((c) => c.status === 'yet_to_start');
  if (body.refundType === 'reward') {
    const refunds = refundView(enrollmentsOf(batch.id), open);
    refundAsRewards(refunds, 'batchCancellation');
  }
  open.forEach((item) => cancelClass(item, reason, user));
  Object.assign(batch, {
    status: 'cancelled',
    visibility: false,
    cancelledReason: reason,
    cancelledBy: `${user.firstName} ${user.lastName}`,
    cancelledAt: nowIso(),
  });
};

module.exports = (route) => {
  /* --------------------------- list and create -------------------------- */

  route('get', 'batches', ({ query, user, locationId }) => {
    // Instructors see everything they teach, whatever the location.
    let list = query.instructorId
      ? batchesTaughtBy(query.instructorId)
      : all('batches').filter(
          (b) => b.locationId === (Number(query.location) || locationId),
        );
    if (user.role === 'tenant_instructor' && !query.instructorId) {
      const own = batchesTaughtBy(user.id);
      list = list.filter((b) => own.includes(b));
    }
    if (query.termId) {
      list = list.filter((b) => b.termId === Number(query.termId));
    }
    if (query.onlyEnrolledBatches === 'true') {
      list = list.filter((b) => membersOf(b.id).length);
    }
    return list.map(batchView);
  });

  const createBatch = ({ body, locationId }) => {
    const term = needTerm(body.termId);
    if (!find('employees', body.instructor)) {
      fail('error_invalid_instructor_id');
    }
    const slots = slotsFor(body, term.to, locationId);
    const id = nextId('batches');
    const batch = {
      id,
      batchCode: `B${String(id).padStart(3, '0')}`,
      title: body.title,
      description: body.description,
      termId: term.id,
      locationId,
      instructorId: body.instructor,
      feePerClass: toNumber(body.feePerClass),
      maxCapacity: Number(body.maxCapacity),
      status: 'draft',
      visibility: false,
      recurring: !!body.recurring,
      recurringPattern: patternOf(body, durationOf(slots[0])),
      // The create form really does send the misspelled key.
      eligibilityCriteria:
        body.eligiblilityCriteria || body.eligibilityCriteria || [],
      allowEnrollmentDuringTenure: !!body.allowEnrollmentDuringTenure,
      chargeForCompleteClasses: !!body.chargeForCompleteClasses,
      createdAt: nowIso(),
    };
    scheduleClasses(batch, slots);
    insert('batches', batch);
    addPlan(id, { title: 'Current batch', default: true });
    return batchView(batch);
  };
  route('post', 'batches', createBatch, CREATED);

  route('get', 'batches/instructors', () =>
    all('employees')
      .filter((e) => e.role === 'tenant_instructor' && e.status === 'active')
      .map(profile),
  );
  route('post', 'batches/verify-code', ({ body }) =>
    find('batches', body.code, 'batchCode')
      ? fail('error_code_already_exists')
      : { success: true },
  );
  route('post', 'batches/slots', ({ body, headers, locationId }) =>
    slotsFor(body, headers['term-end-date'], locationId),
  );

  /* -------------------------------- edit -------------------------------- */

  route('get', 'batches/:id', ({ params }) => batchView(needBatch(params.id)));
  route('patch', 'batches/:id', ({ params, body }) => {
    const batch = needBatch(params.id);
    [
      'title',
      'description',
      'allowEnrollmentDuringTenure',
      'chargeForCompleteClasses',
    ].forEach((key) => {
      if (body[key] !== undefined) batch[key] = body[key];
    });
    if (body.maxCapacity) batch.maxCapacity = Number(body.maxCapacity);
    return batchView(batch);
  });
  route('patch', 'batches/:id/visibility', ({ params, body }) => {
    const batch = needBatch(params.id);
    batch.visibility = !!body.visibility;
    return { id: batch.id };
  });
  route('patch', 'batches/:id/base-fee', ({ params, body }) => {
    const batch = needBatch(params.id);
    const fee = toNumber(body.feePerClass);
    if (!(fee > 0)) fail('error_invalid_fee');
    batch.feePerClass = fee;
    return { id: batch.id };
  });

  const frequencyEligibility = ({ params, body }) => {
    const batch = needBatch(params.id);
    frequencySlots(batch, body);
    if (!body.override && membersOf(batch.id).length) {
      fail('frequency_conflict');
    }
    return { id: batch.id };
  };
  route(
    'post',
    'batches/:id/frequency-eligibility',
    frequencyEligibility,
    CREATED,
  );
  route('put', 'batches/:id/frequency', ({ params, body }) => {
    const batch = needBatch(params.id);
    const slots = frequencySlots(batch, body);
    scheduleClasses(batch, slots);
    batch.recurring = !!body.recurring;
    batch.recurringPattern = patternOf(body, durationOf(slots[0]));
    return batchView(batch);
  });

  const eligibilityCheck = ({ params, body }) => {
    const batch = needBatch(params.id);
    checkCriteria(batch, body);
    return batchView(batch);
  };
  route(
    'post',
    'batches/:id/update-eligibility-check',
    eligibilityCheck,
    CREATED,
  );
  route('put', 'batches/:id/eligibility-criteria', ({ params, body }) => {
    const batch = needBatch(params.id);
    batch.eligibilityCriteria = checkCriteria(batch, body);
    return batchView(batch);
  });

  route('get', 'batches/:id/eligible-instructors', ({ params }) => {
    const batch = needBatch(params.id);
    const items = classesOf(batch.id);
    return all('employees')
      .filter((e) => e.role === 'tenant_instructor' && e.status === 'active')
      .map((e) => ({
        eligible: !isInstructorBusy(e.id, items, batch.id),
        instructor: person(e),
      }));
  });
  route('patch', 'batches/:id/instructor', ({ params, body }) => {
    const batch = needBatch(params.id);
    batch.instructorId = needEmployee(body.instructorId).id;
    classesOf(batch.id)
      .filter((item) => item.status === 'yet_to_start')
      .forEach((item) =>
        Object.assign(item, { instructorId: batch.instructorId }),
      );
    return { id: batch.id };
  });

  /* -------------------------------- plans ------------------------------- */

  route('get', 'batches/:id/plans', ({ params }) =>
    plansOf(needBatch(params.id)),
  );
  const createPlan = ({ params, body }) => {
    const batch = needBatch(params.id);
    checkApplicable(body.applicableBatchIds);
    return { id: addPlan(batch.id, body).planId };
  };
  route('post', 'batches/:id/plans', createPlan, CREATED);
  route('put', 'batches/:id/plans/:planId', ({ params, body }) => {
    needBatch(params.id);
    checkApplicable(body.applicableBatchIds);
    const plan =
      find('plans', params.planId, 'planId') ||
      fail('error_plan_not_found', 404);
    Object.assign(plan, {
      title: body.title ?? plan.title,
      applicableBatchIds: (
        body.applicableBatchIds || plan.applicableBatchIds
      ).map(Number),
      discountType: body.discountType ?? plan.discountType,
      discountValue: Number(body.discountValue ?? plan.discountValue),
    });
    return { id: plan.planId };
  });

  /* ---- these share the /batches/:id shape but take other kinds of id --- */

  route('get', 'batches/:termId/incomplete', ({ params, query, locationId }) =>
    all('batches')
      .filter(
        (b) =>
          b.termId === Number(params.termId) &&
          b.id !== Number(query.exclude) &&
          b.locationId === locationId &&
          !CLOSED.includes(b.status),
      )
      .map(batchView),
  );
  route('get', 'batches/:instructorId/batches', ({ params }) => {
    const employee = needEmployee(params.instructorId);
    return {
      instructorId: employee.id,
      role: employee.role,
      instructorFirstName: employee.firstName,
      instructorLastName: employee.lastName,
      instructorAssignedBatches: batchesTaughtBy(employee.id).map(batchView),
    };
  });
  route('get', 'batches/:studentId/enrolled', ({ params, headers }) =>
    all('enrollments')
      .filter(
        (e) =>
          e.studentId === params.studentId &&
          (headers['only-paid-enrollment'] !== 'true' || e.source === 'paid'),
      )
      .map((e) => {
        const batch = find('batches', e.batchId);
        const term = find('terms', batch.termId);
        return {
          batchId: batch.id,
          batchTitle: batch.title,
          batchCode: batch.batchCode,
          termTitle: term.title,
          termCode: term.code,
        };
      }),
  );
  // "Cancel term" in the portal.
  route('patch', 'batches/:termId/deactivate', ({ params, body, user }) => {
    const term = needTerm(params.termId);
    term.status = 'cancelled';
    const reason = { ...body, cancelReason: body.cancelReason || 'Cancelled' };
    all('batches')
      .filter((b) => b.termId === term.id && !CLOSED.includes(b.status))
      .forEach((b) => cancelBatch(b, reason, user));
    return { id: term.id };
  });

  /* ------------------------- classes and students ----------------------- */

  route('get', 'batches/:id/classes', ({ params }) =>
    classesOf(needBatch(params.id).id).map(classView),
  );
  // With an `event-type` header this is the refund preview of a cancellation.
  route('get', 'batches/:id/students', ({ params, headers }) => {
    const { id } = needBatch(params.id);
    return headers['event-type']
      ? refundView(enrollmentsOf(id), classesOf(id))
      : enrollmentsOf(id).map(enrollmentView);
  });
  route('get', 'batches/:id/trial-waitlist', ({ params }) =>
    all('waitlist')
      .filter((w) => w.batchId === Number(params.id))
      .map((w) => ({
        createdAt: w.createdAt,
        source: 'waitlist',
        studentDetails: profile(find('customers', w.studentId)),
      })),
  );

  route('post', 'batches/:id/allocate-student', ({ params, body }) => {
    const batch = needBatch(params.id);
    return body.studentIds.map((studentId) => {
      needCustomer(studentId);
      const current = enrollmentsOf(batch.id).find(
        (e) => e.studentId === studentId,
      );
      if (current && current.source !== 'trial') {
        return {
          success: false,
          studentId,
          error: 'error_student_already_existed_as_batch_student',
        };
      }
      if (membersOf(batch.id).length >= batch.maxCapacity) {
        fail('error_paid_student_capacity_exceeded');
      }
      const enrollment =
        current ||
        insert('enrollments', {
          batchId: batch.id,
          studentId,
          orderId: null,
          createdAt: nowIso(),
        });
      Object.assign(enrollment, { source: 'admin_allocated', classId: null });
      removeWhere(
        'waitlist',
        (w) => w.batchId === batch.id && w.studentId === studentId,
      );
      return { success: true, studentId, batchStudentId: enrollment.id };
    });
  });

  /* -------------------------------- trials ------------------------------ */

  route('get', 'batches/:id/eligible-students', ({ params, query }) => {
    const batch = needBatch(params.id);
    const keyword = String(query.keyWord || '')
      .trim()
      .toLowerCase();
    const enrolled = enrollmentsOf(batch.id).map((e) => e.studentId);
    return all('customers')
      .filter(
        (c) =>
          !enrolled.includes(c.id) &&
          meetsCriteria(c, batch.eligibilityCriteria) &&
          `${c.firstName} ${c.lastName} ${c.email} ${c.contactNumber}`
            .toLowerCase()
            .includes(keyword),
      )
      .map((c) => ({
        studentDetails: profile(c),
        isOwner: !c.ownerId,
        ownerDetails: profile(find('customers', c.ownerId) || c),
      }));
  });
  route('get', 'batches/:id/student-conflict-classes', ({ params, query }) => {
    const batch = needBatch(params.id);
    const student = needCustomer(query.studentId);
    const isOpen = (item) => item.status === 'yet_to_start';
    const upcoming = classesOf(batch.id).filter(isOpen);
    const conflictBatches = all('enrollments')
      .filter((e) => e.studentId === student.id && e.batchId !== batch.id)
      .flatMap((e) =>
        classesOf(e.batchId).filter(
          (item) =>
            isOpen(item) &&
            (e.source !== 'trial' || e.classId === item.id) &&
            upcoming.some((other) => overlaps(item, other)),
        ),
      )
      .map((item) => ({
        batchTitle: find('batches', item.batchId).title,
        classId: item.id,
        classNo: item.classNumber,
        classFromTime: item.from,
        classToTime: item.to,
      }));
    if (!conflictBatches.length) return [];
    return [{ ...person(student), studentId: student.id, conflictBatches }];
  });
  route('post', 'batches/:id/trial', ({ params, body, headers }) => {
    const batch = needBatch(params.id);
    const student = needCustomer(headers['impersonation-id']);
    if (enrollmentsOf(batch.id).some((e) => e.studentId === student.id)) {
      fail('error_student_already_enrolled');
    }
    if (!meetsCriteria(student, batch.eligibilityCriteria)) {
      fail('error_batch_eligibility_not_valid');
    }
    return insert('enrollments', {
      batchId: batch.id,
      studentId: student.id,
      source: 'trial',
      classId: needClass(body.classId).id,
      orderId: null,
      createdAt: nowIso(),
    });
  });

  /* ------------------------------- status ------------------------------- */

  route('post', 'batches/:id/publish', ({ params, body }) => {
    const batch = needBatch(params.id);
    const items = classesOf(batch.id);
    if (!find('employees', batch.instructorId)) {
      fail('error_instructor_not_found_for_batch');
    }
    if (items.some((item) => new Date(item.from) < new Date())) {
      fail('error_batch_already_started');
    }
    if (
      !body.override &&
      isInstructorBusy(batch.instructorId, items, batch.id)
    ) {
      fail('error_instructor_classes_conflict');
    }
    batch.status = 'published'; // visibility is a separate toggle
    return { id: batch.id };
  });
  route('post', 'batches/:id/unpublish', ({ params }) => {
    const batch = needBatch(params.id);
    Object.assign(batch, { status: 'unpublished', visibility: false });
    return { id: batch.id };
  });
  route('patch', 'batches/:id/cancel', ({ params, body, user }) => {
    const batch = needBatch(params.id);
    if (batch.status === 'cancelled') fail('error_batch_already_cancelled');
    cancelBatch(batch, body, user);
    return { id: batch.id };
  });
};
