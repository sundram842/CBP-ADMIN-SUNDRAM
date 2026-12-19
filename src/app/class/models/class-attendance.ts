import { Injectable } from '@angular/core';
import { Adapter } from 'src/app/global/utils/adapter';

export class ClassAttendance {
  classId!: number;

  fromDate!: Date;

  attended!: string;

  endDate!: Date;

  cancelledReason?: string;
}

@Injectable({
  providedIn: 'root',
})
export class ClassAttendanceAdapter implements Adapter<ClassAttendance> {
  adapt(data: any): ClassAttendance {
    const classAttendance = new ClassAttendance();
    try {
      classAttendance.classId = data?.classId;
      classAttendance.fromDate = new Date(data?.fromDate);
      classAttendance.attended = data?.attended;
      classAttendance.endDate = new Date(data?.endDate);
      classAttendance.cancelledReason = data?.cancelledReason;
    } catch (e) {
      console.log(e);
    }
    return classAttendance;
  }
}
