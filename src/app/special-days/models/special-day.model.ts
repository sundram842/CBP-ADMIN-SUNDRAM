import { Adapter } from 'src/app/global/utils/adapter';
import {
  SpecialDaySource,
  SpecialDayStatus,
  SpecialDayType,
} from './special-day.constant';
import { Injectable } from '@angular/core';

export class SpecialDay {
  id!: number;

  title!: string;

  holidayType!: SpecialDayType;

  source?: SpecialDaySource;

  locationId!: number;

  startDate!: Date;

  endDate!: Date;

  status?: SpecialDayStatus;

  allLocations!: boolean;

  static bindData(data: SpecialDay, allLocations: boolean): SpecialDay {
    const specialDay = new SpecialDay();
    specialDay.title = data.title;
    specialDay.allLocations = allLocations;
    specialDay.holidayType = data.holidayType;
    specialDay.source = SpecialDaySource.MANUAL;

    specialDay.startDate = data.startDate;
    specialDay.endDate = data.endDate ? data.endDate : data.startDate;
    specialDay.status = SpecialDayStatus.ACTIVE;

    return specialDay;
  }
}
export class SpecialDayData {
  specialDayId!: string;

  formStatus!: string;
}

export class UpdateSpecialDay {
  title!: string;
}
@Injectable({
  providedIn: 'root',
})
export class SpecialDayAdapter implements Adapter<SpecialDay> {
  adapt(data: any): SpecialDay {
    const specialDay = new SpecialDay();
    try {
      specialDay.id = data?.id;
      specialDay.title = data?.title;
      specialDay.startDate = data?.startDate;
      specialDay.endDate = data?.endDate;
      specialDay.holidayType = data?.type;
      specialDay.source = data?.source;
      specialDay.status = data?.status;
    } catch (e) {
      throw e;
    }
    return specialDay;
  }
}
