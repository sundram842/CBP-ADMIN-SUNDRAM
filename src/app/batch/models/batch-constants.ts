import { EligibilityCriteria } from './eligibility-criteria';
import { UntypedFormGroup } from '@angular/forms';

export enum DayOfWeek {
  Sunday = 1,
  Monday = 2,
  Tuesday = 3,
  Wednesday = 4,
  Thursday = 5,
  Friday = 6,
  Saturday = 7,
}

export enum SelectedView {
  LIST = 'list',
  GRID = 'grid',
}

export enum CustomWeek {
  SELECTED = 'customWeekSelected',
  DEFAULT = 'customeweekDefault',
}

export enum Eligibility {
  AGE = 'age',
  GENDER = 'gender',
}
export const days: string[] = [
  'Sunday',
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
];

export enum CompareOperator {
  GREATER_THAN = 'greater_tham',
  LESS_THEN = 'less_than',
}

export enum RefundType {
  SOURCE_ACCOUNT = 'source_account',
  REWARDS = 'reward',
  FORM_SOURCE_ACCOUNT = 'Source account',
  FORM_REWARDS = 'rewards',
  FORM_OTHERS = 'others',
}

export enum SessionColumns {
  TITLE = 'title',
  DAY = 'day',
  SERIAL_NUMBER = 'serialNumber',
  INSTRUCTOR = 'instructor',
}

export enum ClassRewardStudents {
  STUDENTS = 'Students',
  STUDENT = 'Student',
  REFUND = 'Refund',
  REWARD = 'Reward',
}

export enum ChangeClassInstructors {
  BATCH_NOT_FOUND = 'error_batch_not_found',
}

export const eligibilityCriteria: EligibilityCriteria[] = [
  // {
  //   "key": "gender",
  //   "compareOperator": "equals",
  //   "value": "male"
  // },
  // {
  //   "key": "gender",
  //   "compareOperator": "equals",
  //   "value": "trans"
  // },
  // {
  //   "key": "gender",
  //   "compareOperator": "equals",
  //   "value": "female"
  // },
  // {
  //   "key": "age",
  //   "compareOperator": "greater_than",
  //   "value": "5"
  // },
  // {
  //   "key": "age",
  //   "compareOperator": "less_than",
  //   "value": "20"
  // }
];

export class FilterForm {
  dateFrom?: string;

  dateTo?: string;

  location?: number;

  ageGroup?: number;

  bindData(
    dateFrom: string,
    dateTo: string,
    formGroup: UntypedFormGroup,
  ): FilterForm {
    if (dateFrom) this.dateFrom = dateFrom;
    if (dateTo) this.dateTo = dateTo;
    if (formGroup.get('ageGroup')?.value)
      this.ageGroup = parseInt(formGroup.get('ageGroup')?.value);
    if (formGroup.get('location')?.value)
      this.location = formGroup.get('location')?.value.id;
    return this;
  }
}

export const batchFilterQueryParams: ('date_from' | 'date_to' | 'age_group')[] =
  ['date_from', 'date_to', 'age_group'];

export const BatchFilterFromControls = {
  date_from: 'dateFrom',
  date_to: 'dateTo',
  age_group: 'ageGroup',
};

export class BatchFilterParams {
  date_from?: string;

  date_to?: string;

  age_group?: number;
  // location?: number;

  bindData(
    dateFrom: string,
    dateTo: string,
    formGroup: UntypedFormGroup,
  ): BatchFilterParams {
    if (dateFrom) this.date_from = dateFrom;
    if (dateTo) this.date_to = dateTo;
    if (formGroup.get('ageGroup')?.value)
      this.age_group = parseInt(formGroup.get('ageGroup')?.value);
    // if (formGroup.get('location')?.value) this.location = formGroup.get('location')?.value.id;
    return this;
  }
}
