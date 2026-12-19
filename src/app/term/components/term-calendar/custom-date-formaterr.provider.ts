import { CalendarDateFormatter, DateFormatterParams } from 'angular-calendar';
import { formatDate } from '@angular/common';
import { Injectable } from '@angular/core';

@Injectable()
export class CustomDateFormatter extends CalendarDateFormatter {
  // you can override any of the methods defined in the parent class

  public monthViewColumnHeader({ date }: DateFormatterParams): string {
    return formatDate(date, 'EEE', 'en');
  }

  public monthViewTitle({ date }: DateFormatterParams): string {
    return formatDate(date, 'MMM y', 'en');
  }

  public weekViewColumnHeader({ date }: DateFormatterParams): string {
    return formatDate(date, 'd EEE', 'en');
  }

  public dayViewHour({ date }: DateFormatterParams): string {
    return formatDate(date, 'HH:mm', 'en');
  }

  public weekViewHour({ date }: DateFormatterParams): string {
    return formatDate(date, 'HH:mm', 'en');
  }

  public weekViewColumnSubHeader({ date }: DateFormatterParams): string {
    return formatDate(date, '', 'en');
  }

  public dayViewTitle({ date }: DateFormatterParams): string {
    return formatDate(date, 'MMM d', 'en');
  }
  // public weekViewTitle({ date,  }: DateFormatterParams): string {
  //   return formatDate(date, 'MMM d', 'en');
  // }
}
