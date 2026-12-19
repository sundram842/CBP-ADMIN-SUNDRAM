import { Recurring } from './batch.model';

export enum FrequencyError {
  FRQCONFLICT = 'frequency_conflict',
  SCHEDULE_CONFLICT = 'error_existing_published_batch_schedule_conflict',
  ENDDATE_CONFLICT = 'error_recurrence_end_date_conflict',
  OCCURENCE_EXCEEDED = 'error_batch_occurences_exceeded',
  UNABLE_TO_UPDATE = 'error_unable_to_update_batch_frequency',
}

export enum DateError {
  PAST_DATE_ERROR = 'error_from_should_not_be_past_date',
}

export enum ScheduleError {
  ERROR_RECURRING_END_DATE_ERROR = 'recurrence_end_date_error',
  ERROR_FROM_MUST_BE_STRING_DATE_TIME_FORMAT = 'error_from_must_be_string_date_time_format',
  ERROR_FROM_DATE_CANNOT_BE_EMPTY = 'error_from_date_cannot_be_empty',
}

export class UpdateFrequency {
  override!: boolean;

  recurring!: boolean;

  from!: Date;

  to?: Date;

  recurringPattern?: Recurring;

  static BindForm(
    body: any,
    editFromTime: string,
    editEndTime: string,
    editRecurringFrom: string,
    endDate: boolean,
    occurence: boolean,
    editDateTime?: string,
  ): UpdateFrequency {
    const updateFrequency = new UpdateFrequency();
    updateFrequency.override = body.override;
    updateFrequency.recurring = body.recurring;
    updateFrequency.from = new Date(editFromTime);
    if (!updateFrequency.recurring) {
      updateFrequency.to = new Date(editEndTime);
    }
    if (updateFrequency.recurring) {
      if (body.frequency === 1) {
        delete body.repeatOn;
      }
      if (endDate) {
        body.endAfterOccurrences = null;
      } else if (occurence) {
        delete body.endDate;
      }
      updateFrequency.recurringPattern = {
        from: new Date(editRecurringFrom),
        to: editDateTime ? new Date(editDateTime) : undefined,
        interval: body.interval ? body.interval : 3,
        neverEnd: body.neverEnd ? body.neverEnd : false,
        endAfterOccurrences: body.endAfterOccurrences,
        frequency: body.frequency,
        repeatEvery: body.repeatEvery,
        repeatOn: body.repeatOn,
        endDate: body.endDate,
      };
    }

    return updateFrequency;
  }
}

export class CreateFrequency {
  recurring!: boolean;

  from!: Date;

  to?: Date;

  recurringPattern?: Recurring;

  static BindForm(
    body: any,
    editFromTime: string,
    editEndTime: string,
    endDate: boolean,
    occurence: boolean,
    editDateTime?: string,
  ): CreateFrequency {
    const createFrequency = new CreateFrequency();
    createFrequency.recurring = body.recurring;
    createFrequency.from = new Date(editFromTime);
    if (!createFrequency.recurring) {
      createFrequency.to = new Date(editEndTime);
    }
    if (createFrequency.recurring) {
      if (body.frequency === 1) {
        delete body.repeatOn;
      }
      if (endDate) {
        body.endAfterOccurrences = null;
      } else if (occurence) {
        delete body.endDate;
      }
      createFrequency.recurringPattern = {
        from: new Date(editFromTime),
        to: new Date(editEndTime),
        interval: body.interval ? body.interval : 3,
        neverEnd: body.neverEnd ? body.neverEnd : false,
        endAfterOccurrences: body.endAfterOccurrences,
        frequency: body.frequency,
        repeatEvery: body.repeatEvery,
        repeatOn: body.repeatOn,
        endDate: editDateTime ? new Date(editDateTime) : undefined,
      };
    }

    return createFrequency;
  }
}
