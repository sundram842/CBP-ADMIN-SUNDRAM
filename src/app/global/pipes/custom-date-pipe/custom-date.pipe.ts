import { Pipe, PipeTransform } from '@angular/core';
import * as moment from 'moment';

@Pipe({
  name: 'customDate',
})
export class CustomDatePipe implements PipeTransform {
  // constructor(public datepipe: DatePipe){}

  transform(value: any): any {
    if (value) {
      let d: moment.Moment = moment(value);

      const convertedDateToTimeZone = moment(d)
        .utcOffset(0)
        .subtract(moment(d).utcOffset(), 'minutes')
        .toDate();
      let formattedDate = moment(convertedDateToTimeZone).format('ll');

      return formattedDate;
    } else {
      return null;
    }
  }
}
