import {
  AbstractControl,
  UntypedFormGroup,
  ValidationErrors,
} from '@angular/forms';

export function dateRangeValidator(
  control: AbstractControl,
): ValidationErrors | null {
  const formGroup = control as UntypedFormGroup;
  const startDate = formGroup.parent?.get('startDate')?.value;
  const endDate = formGroup.parent?.get('endDate')?.value;

  if (startDate && endDate) {
    const start = new Date(startDate);
    const end = new Date(endDate);

    if (start >= end) {
      return { dateRangeInvalid: true };
    } else if (
      control.parent?.get('startDate')?.invalid ||
      control.parent?.get('endDate')?.invalid
    ) {
      control.parent?.get('startDate')?.setErrors(null);
      control.parent?.get('endDate')?.setErrors(null);
    }
  }

  return null;
}
