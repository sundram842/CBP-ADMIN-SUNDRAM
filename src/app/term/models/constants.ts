import { AbstractControl } from '@angular/forms';
import { TermInput } from './term-constants';
import { Term } from './term.model';

export interface TermForm {
  code: AbstractControl<string>;
  codeVerified: AbstractControl<any>;
  title: AbstractControl<string>;
  notes: AbstractControl<string>;
  tags: AbstractControl<string[]>;
  startDate: AbstractControl<any>;
  endDate: AbstractControl<any>;
  payCycle: AbstractControl<string>;
}
export interface TermDetailForm {
  title: AbstractControl<string>;
  notes: AbstractControl<string>;
  tags: AbstractControl<string[]>;
}
export interface TermFrequencyForm {
  from: AbstractControl<string>;
  to: AbstractControl<string>;
}
export interface CancelTermForm {
  cancelReason: AbstractControl<string>;
  cancelNote: AbstractControl<string>;
}
export enum SelectView {
  LIST_VIEW = 'listView',
  GRID_VIEW = 'gridView',
}
export enum Occurrences {
  END_ON_THIS_DAY = 'Ends on this day',
  OCCURRENCES_BEFORE_ENDS = 'Occurrences before ends',
}
export interface ScheduleResponse {
  from?: string;
  to?: string;
}
export const termPayCycle: TermInput[] = [
  { id: 1, name: 'Pre-Paid' },
  { id: 2, name: 'Post-Paid' },
  { id: 3, name: 'Pay Per Session' },
];
export const termLocations: TermInput[] = [
  { id: 1, name: 'Chesterfeild' },
  { id: 2, name: 'Basking Ridge' },
  { id: 3, name: 'Mt,Laurel' },
];

export const termRecurrenceEnds: TermInput[] = [
  { id: 1, name: 'End on this day' },
  { id: 2, name: 'Occurrences before ends' },
];
export const termOccurrrences: TermInput[] = [
  { id: 1, name: '1 Occurrences' },
  { id: 2, name: '2 Occurrences' },
  { id: 3, name: '3 Occurrences' },
  { id: 4, name: '4 Occurrences' },
];

export const termDetailData: Term = {
  id: 1,
  code: 'TERM01',
  title: 'Curtain Call',
  description: 'this is description',
  runningStatus: 'Ongoing',
  startDate: new Date('2023-03-19'),
  endDate: new Date('2023-05-19'),
  batches: 1,
  recurring: 'yes',
  payCycle: 'Post-Paid',
  tags: ['Dance Fusion', 'Fusion'],
  // location: '1259 US-46, East BIdg, Parsippany, NJ 07054',
  recurringStatus: '',
  interval: undefined,
  notes: '',
};

export const cancelReasons: TermInput[] = [
  { id: 1, reason: 'Unforeseen Circumstances' },
  { id: 2, reason: 'Venue or Facility Issue' },
  { id: 3, reason: 'Instructor Unavailability' },
  { id: 4, reason: 'Insufficient Participation' },
];

export enum TermStatus {
  INPROGRESS = 'inprogress',
  COMPLETED = 'completed',
  UPCOMING = 'upcoming',
}

export interface ClassUpdatesForm {
  subject: AbstractControl<string>;
  comment: AbstractControl<string>;
}
