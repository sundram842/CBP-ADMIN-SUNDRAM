import {
  AbstractControl,
  UntypedFormArray,
  ValidationErrors,
  ValidatorFn,
} from '@angular/forms';
import { CriteriaMode } from './batch-constant';

export const reasonFormValidator: ValidatorFn = (
  control: AbstractControl,
): { [key: string]: any } | null => {
  const textControl = control.parent?.get('text');
  const cancelReason = control.parent?.get('cancelReason')?.value;
  return cancelReason === 'others' &&
    (!textControl?.value || textControl.value.length > 200)
    ? { invalidText: true }
    : null;
};
export function noDuplicateValuesValidator(
  control: AbstractControl,
): ValidationErrors | null {
  if (control instanceof UntypedFormArray) {
    const genderValues = control.controls
      .filter((c) => c.get('key')?.value === CriteriaMode.GENDER.toLowerCase())
      .map((c) => c.get('value')?.value);

    const ageValues = control.controls
      .filter((c) => c.get('key')?.value === CriteriaMode.AGE.toLowerCase())
      .map((c) => c.get('value')?.value);

    const ageControls = control.controls
      .filter((c) => c.get('key')?.value === CriteriaMode.AGE.toLowerCase())
      .map((c) => c.get('compareOperator')?.value);

    const hasDuplicateGenders = genderValues.some(
      (val, idx) => genderValues.indexOf(val) !== idx,
    );

    const hasDuplicateAges = ageValues.some(
      (val, idx) => ageValues.indexOf(val) !== idx,
    );

    const hasDuplicateOperators = ageControls.some(
      (operator, index) => ageControls.indexOf(operator) !== index,
    );

    let errors: ValidationErrors = {};

    if (hasDuplicateGenders) {
      errors.duplicateGenders = true;
    }

    if (hasDuplicateAges) {
      errors.duplicateAges = true;
    }

    if (hasDuplicateOperators) {
      errors.duplicateAgeCriteria = true;
    }

    return Object.keys(errors).length > 0 ? errors : null;
  }

  return null;
}

export function compareOperatorValidator(
  control: AbstractControl,
): ValidationErrors | null {
  if (control instanceof UntypedFormArray) {
    let errors: ValidationErrors = {};
    control.controls.forEach((ctrl) => {
      const value = ctrl.get('value')?.value;
      const compareOperator = ctrl.get('compareOperator')?.value;
      if (value !== '' && value === 125 && compareOperator === 'greater_than') {
        errors.compareGreaterValue = true;
      }

      if (value !== '' && value <= 1 && compareOperator === 'less_than') {
        errors.lessthanValue = true;
      }
    });
    return Object.keys(errors).length > 0 ? errors : null;
  }

  return null;
}
