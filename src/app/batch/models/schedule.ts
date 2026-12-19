import { Injectable } from '@angular/core';
import { Adapter } from 'src/app/global/utils/adapter';

export class Schedule {
  start!: Date;

  end!: Date;

  skipped!: boolean;

  skipReason?: SkipReason;
}

@Injectable({
  providedIn: 'root',
})
export class ScheduleAdapter implements Adapter<Schedule> {
  adapt(data: any): Schedule {
    let schedule = new Schedule();
    try {
      schedule.start = data.from ?? data.start;
      schedule.end = data.to ?? data.end;
      schedule.skipped = data.skipped;
      if (data.skipped && data.skipReason) {
        // eslint-disable-next-line @typescript-eslint/no-use-before-define
        schedule.skipReason = new SkipReasonAdapter().adapt(data.skipReason);
      }
    } catch (e) {
      console.log(e);
    }
    return schedule;
  }
}

export class SkipReason {
  id!: number;

  title!: String;

  type?: String;

  source?: String;
}

export class SkipReasonAdapter implements Adapter<SkipReason> {
  adapt(data: any): SkipReason {
    let skip = new SkipReason();
    try {
      skip.id = data.id;
      skip.title = data.title;
      skip.source = data.source;
      skip.type = data.type;
    } catch (e) {
      console.log(e);
    }
    return skip;
  }
}
