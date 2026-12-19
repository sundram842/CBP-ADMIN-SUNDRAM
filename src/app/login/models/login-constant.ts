export enum ErrorMessage {
  INVALID_EMAIL = 'error_invalid_email',
  INVALID_OTP = 'error_verification_code_failed',
  INVALID_PASSWORD = 'error_password_does_not_match',
  INVALID_Email_FORMAT = 'error_invalid_email_format',
  INVALID_INPUT_FORMAT = 'error_password_must_contain_at_least_1_uppercase_letter_1_lowercase_letter_1_number_1_special_character_and_be_at_least_8_characters_long',
  INVALID_CLIENT_ID = 'error_invalid_client_id',
  INVALID_USER_ID = 'error_invalid_user_id',
}

export enum RegisterSource {
  EMAIL = 'email',
  FACEBOOK = 'gmail',
  APPLE = 'apple',
}
export enum RouterName {
  EMAIL = 'Email-Validation-Step',
  OTP = 'OTP-Confirmation-Step',
  PASSWORD = 'Password-Reset-Step',
}
