import { Component, ViewChild, TemplateRef, Input } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import {
  CalendarEvent,
  CalendarEventTimesChangedEvent,
  CalendarView,
} from 'angular-calendar';
import { Subject } from 'rxjs';
import { startOfDay, addHours, addMinutes } from 'date-fns';
import startOfHour from 'date-fns/esm/startOfHour/index.js';
import { CalendarDateFormatter } from 'angular-calendar';
import { CustomDateFormatter } from './custom-date-formaterr.provider';
import { Term } from '../../models/term.model';
import { Router } from '@angular/router';
@Component({
  selector: 'app-term-calendar',
  templateUrl: './term-calendar.component.html',
  styleUrls: ['./term-calendar.component.scss'],
  providers: [
    {
      provide: CalendarDateFormatter,
      useClass: CustomDateFormatter,
    },
  ],
})
export class TermCalendarComponent {
  public locale!: string;

  private activeDayIsOpen: boolean = true;

  public term!: Term;

  @Input({ required: true }) public viewDate!: Date;

  @ViewChild('modalContent', { static: true }) modalContent:
    | TemplateRef<any>
    | undefined;

  public view: CalendarView = CalendarView.Month;

  public CalendarView = CalendarView;

  public refresh = new Subject<void>();

  public events: CalendarEvent[] = [
    {
      start: startOfDay(new Date()),
      end: startOfHour(new Date()),
      title: 'Curtain Call',
    },
    {
      start: addMinutes(addHours(startOfDay(new Date()), 4), 30),
      end: addMinutes(addHours(startOfDay(new Date()), 5), 30),
      title: 'Basic Bells',
    },
    {
      start: addMinutes(addHours(startOfDay(new Date()), 4), 40),
      end: addMinutes(addHours(startOfDay(new Date()), 7), 30),
      title: 'Class Fusion',
    },
    {
      start: addMinutes(addHours(startOfDay(new Date()), 4), 40),
      end: addMinutes(addHours(startOfDay(new Date()), 8), 30),
      title: 'Rolls Rimjim',
    },
    {
      start: addMinutes(addHours(startOfDay(new Date()), 4), 40),
      end: addMinutes(addHours(startOfDay(new Date()), 8), 30),
      title: 'Bollywood',
    },
  ];

  constructor(
    private readonly dialog: MatDialog,
    private router: Router,
  ) {}

  public eventTimesChanged({
    event,
    newStart,
    newEnd,
  }: CalendarEventTimesChangedEvent): void {
    this.events = this.events.map((iEvent) => {
      if (iEvent === event) {
        return {
          ...event,
          start: newStart,
          end: newEnd,
        };
      }
      return iEvent;
    });
  }

  public setView(view: CalendarView): void {
    this.view = view;
  }

  public closeOpenMonthViewDay(): void {
    this.activeDayIsOpen = false;
  }

  public closeMenu(menu: any): void {
    menu.closeMenu(); // This closes the mat-menu
  }

  public openTermDialog(): void {
    // this.dialog.open(TermViewDialogComponent, {
    //   width: '1000px',
    //   panelClass: ['custommodal','tabsModal'],
    //   disableClose: true,
    //   data: this.batchDetailData,
    // });
    this.router.navigateByUrl('/terms/' + this.term.id);
  }
}
