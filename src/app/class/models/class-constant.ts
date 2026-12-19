export enum EnrollmentStatus {
  PAID = 'succeeded',
  INITIATED = 'initiated',
  FAILED = 'failed',
}

export enum Student {
  ATTENDANCE = 'attendance',
}

export enum EnrollmentQuestionAndAnswers {
  ANY_ALLERGIES = 'Any allergies',
  MEDICAL_HISTORY = 'Medical history',
  GUARDIAN1 = 'Guardian 1',
  GUARDIAN2 = 'Guardian 2',
  EMERGENCY_CONTACT = 'Emergency Contact',
  MEDICAL_DETAILS = 'medical_details',
  FILL_IN_DETAILS = 'Please fill in the details',
  ALLERGIES_COMMENT = 'allergies-comment',
  MEDICAL_HISTORY_COMMENT = 'medical-history-comment',
  GUARDIAN_DROPDOWN = 'guardian_dropdown',
  REFERRAL_PANEL = 'referralPanel',
  GUARDIAN_1 = 'guardian1',
  GUARDIAN_2 = 'guardian2',
  EMERGENCY_CONTACT_NAME = 'emergencyContact',
  REGISTRATION = 'registration',
  RELATION1 = 'relation1',
  RELATION2 = 'relation2',
}

export enum PostComments {
  ERROR_CLASS_STUDENTS_NOT_FOUND = 'error_class_students_not_found',
}
