import { AbstractControl, ValidationErrors } from '@angular/forms';

export function timeValidator(
  control: AbstractControl,
): ValidationErrors | null {
  const startTime = control.parent?.get('startTime')?.value;
  const endTime = control.parent?.get('endTime')?.value;

  if (startTime && endTime) {
    const startTimeComponents = startTime.match(/(\d+):(\d+)\s*(\w+)/);
    const endTimeComponents = endTime.match(/(\d+):(\d+)\s*(\w+)/);

    if (startTimeComponents && endTimeComponents) {
      let hours1 = parseInt(startTimeComponents[1], 10);
      const minutes1 = parseInt(startTimeComponents[2], 10);
      const period1 = startTimeComponents[3];

      let hours2 = parseInt(endTimeComponents[1], 10);
      const minutes2 = parseInt(endTimeComponents[2], 10);
      const period2 = endTimeComponents[3];

      // Adjust the hours based on the period (AM/PM)
      if (period1 === 'PM' && hours1 !== 12) hours1 += 12;
      if (period1 === 'AM' && hours1 === 12) hours1 = 0;

      if (period2 === 'PM' && hours2 !== 12) hours2 += 12;
      if (period2 === 'AM' && hours2 === 12) hours2 = 0;

      const time1InMinutes = hours1 * 60 + minutes1;
      const time2InMinutes = hours2 * 60 + minutes2;
      if (time1InMinutes > time2InMinutes) {
        return { timeInvalid: true };
      } else if (time1InMinutes === time2InMinutes) {
        return { timeSame: true };
      } else {
        if (
          control.parent?.get('startTime')?.errors?.timeInvalid ||
          control.parent?.get('endTime')?.errors?.timeInvalid
        ) {
          control.parent?.get('startTime')?.setErrors(null);
          control.parent?.get('endTime')?.setErrors(null);
        }
      }
    }
  }
  return null;
}
