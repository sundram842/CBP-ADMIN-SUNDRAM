import { Injectable } from '@angular/core';
import { Adapter } from 'src/app/global/utils/adapter';

export class Reasons {
  id!: number;

  reasonType?: string;

  reason!: string;

  active!: boolean;
}

@Injectable({
  providedIn: 'root',
})
export class ReasonAdapter implements Adapter<Reasons> {
  adapt(data: any): Reasons {
    let reason = new Reasons();
    try {
      reason.id = data.id;
      reason.reason = data.reason;
      reason.reasonType = data.reasonType;
      reason.active = data.active;
    } catch (e) {
      console.log(e);
    }
    return reason;
  }
}
