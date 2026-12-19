export class EligiblestudentPopUp {
  id!: number;

  start!: Date;

  title!: string;
}

export enum PostTrialErrors {
  ERROR_STUDENT_ALREADY_ENROLLED = 'error_student_already_enrolled',
  ERROR_APPLICABLE_BATCH_NOT_FOUND = 'error_applicable_batch_not_found',
  ERROR_BATCH_ELIGIBILITY_NOT_VALID = 'error_batch_eligibility_not_valid',
  ERROR_USER_NOT_ELIGIBLE_FOR_BASE_BATCH = 'error_user_not_eligible_for_base_batch',
}

export enum GetEligibleStudents {
  error_batch_enrolled_students_not_found = 'error_batch_enrolled_students_not_found',
}
