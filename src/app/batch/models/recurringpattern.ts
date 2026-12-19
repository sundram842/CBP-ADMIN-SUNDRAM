import { Injectable } from '@angular/core';
import { Adapter } from '../../global/utils/adapter';
export class RecurringPattern {
  startDate?: Date;

  endDate?: Date;

  interval?: number;

  neverEnd?: boolean;

  recurrenceEndDate?: Date;

  frequency?: number;

  repeatEvery?: number;

  repeatOn?: number[];

  showWeekRecurrence?: boolean;

  shouldRepeatEvery?: boolean;
}
@Injectable({
  providedIn: 'root',
})
export class RecurringPatternAdapter implements Adapter<RecurringPattern> {
  adapt(data: any): RecurringPattern {
    const recurringPattern = new RecurringPattern();
    try {
      recurringPattern.startDate = data.from;
      recurringPattern.endDate = data.to;
      recurringPattern.interval = data.interval;
      recurringPattern.neverEnd = data.neverEnd;
      recurringPattern.recurrenceEndDate = data.endDate;
      recurringPattern.frequency = data.frequency;
      recurringPattern.repeatEvery = data.repeatEvery;
      recurringPattern.repeatOn = data.repeatOn;
      if (data.frequency == 2) {
        recurringPattern.showWeekRecurrence = true;
      } else {
        recurringPattern.showWeekRecurrence = false;
      }
      if (data.repeatEvery === 1) {
        recurringPattern.shouldRepeatEvery = true;
      } else {
        recurringPattern.shouldRepeatEvery = false;
      }
    } catch (e) {
      console.log(e);
      throw e;
    }
    return recurringPattern;
  }
}
