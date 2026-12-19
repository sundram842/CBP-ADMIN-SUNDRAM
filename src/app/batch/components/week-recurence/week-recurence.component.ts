import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CustomWeek, WeekRecurrence } from '../../models/batch-constant';
import { DayOfWeek, days } from '../../models/batch-constants';
import { Batch } from '../../models/batch.model';

@Component({
  selector: 'app-week-recurence',
  templateUrl: './week-recurence.component.html',
  styleUrls: ['./week-recurence.component.scss'],
})
export class WeekRecurenceComponent {
  // @Input() classForm!:UntypedFormGroup;
  @Input({ required: false }) specialDays?: Batch;

  @Input({ required: false }) selectedDay?: number[];

  @Input() batchContext?: string;

  @Output() daySelection = new EventEmitter();

  public customWeek: typeof CustomWeek = CustomWeek;

  selectedItems: number[] = [];

  public daysOfWeek: string[] = days;

  public weekRecurrences = [
    { id: 1, day: 'Sunday' },
    { id: 2, day: 'Monday' },
    { id: 3, day: 'Tuesday' },
    { id: 4, day: 'Wednesday' },
    { id: 5, day: 'Thursday' },
    { id: 6, day: 'Friday' },
    { id: 7, day: 'Saturday' },
  ];

  ngOnInit(): void {
    if (this.specialDays?.recurringPattern?.repeatOn) {
      this.selectedItems = this.selectedItems.concat(
        this.specialDays?.recurringPattern?.repeatOn,
      );
    }
    if (this.selectedDay) {
      this.selectedItems = this.selectedItems.concat(this.selectedDay);
    }
  }

  onCheckboxSelected(event: Event, item: WeekRecurrence) {
    if (event.target instanceof HTMLInputElement) {
      if (this.selectedItems.includes(item.id)) {
        this.selectedItems.splice(this.selectedItems.indexOf(item.id), 1);
      } else {
        this.selectedItems.push(item.id);
      }
      this.daySelection.emit(this.selectedItems);
    }
  }

  public getColorForDay(day: string): string | null {
    const repeatOn = this.specialDays?.recurringPattern?.repeatOn;
    if (repeatOn) {
      const specialDaysNames: string[] = repeatOn?.map(
        (specialDay: number) => DayOfWeek[specialDay],
      );
      if (specialDaysNames.includes(day)) {
        return CustomWeek.SELECTED;
      } else {
        return CustomWeek.DEFAULT;
      }
    } else if (this.selectedDay) {
      const specialDaysNames: string[] = this.selectedDay?.map(
        (specialDay: number) => DayOfWeek[specialDay],
      );
      if (specialDaysNames.includes(day)) {
        return CustomWeek.SELECTED;
      } else {
        return CustomWeek.DEFAULT;
      }
    }
    return null;
  }
}
