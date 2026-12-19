import { FormControl, ValidationErrors } from '@angular/forms';

export function noWhitespaceValidator(
  control: FormControl,
): ValidationErrors | null {
  const isWhitespace = String(control.value || '').indexOf(' ') !== -1;
  const isValid = !isWhitespace;

  if (control.value === '') {
    return null; // No error for an empty value
  }

  return isValid ? null : { whitespace: true }; // Return 'whitespace' error if the value contains whitespace
}

export function onlyWhitespaceValidator(
  control: FormControl,
): ValidationErrors | null {
  const isValid = control.value ? control.value.trim() === control.value : true;

  return isValid ? null : { whitespace: true }; // Return 'whitespace' error if the value contains whitespace
}

export function noNegativeNumbersValidator(
  control: FormControl,
): ValidationErrors | null {
  const value = control.value;
  return value < 0 ? { noNegativeNumbers: true } : null; // Return validation error if value is negative
}
