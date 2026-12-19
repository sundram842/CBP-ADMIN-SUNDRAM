import { Batch } from 'src/app/batch/models/batch';
import { UserEligibility } from './eligible-user';

export enum PasswordFormContext {
  CHANGE_PASSWORD = 'change_password',
  SET_PASSWORD = 'set_password',
  ONBOARDING_SET_PASSWORD = 'onboarding_set_password',
}
export enum PasswordErrorMessage {
  INVALID_PASSWORD = 'error_new_password_cannot_be_same_as_old_password',
  PASSWORD_MATCH = 'error_old_password_does_not_match',
}

export interface PasswordChangeDialogData {
  context: PasswordFormContext;
}

export interface WaitlistPopupData {
  user: UserEligibility;
  batch: Batch;
}

export enum Member {
  INVITE_MEMBER = 'invite member',
}
