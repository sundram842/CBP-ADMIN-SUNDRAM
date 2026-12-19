import { Injectable } from '@angular/core';
import { InstructorAdapter } from 'src/app/batch/models/batch.model';
import { Adapter } from 'src/app/global/utils/adapter';
import { BasicUserInfo } from 'src/app/user/models/eligible-user';

export class ConflictClass {
  batchId!: number;

  batchName!: string;

  classId!: number;

  fromDate!: Date;

  toDate!: Date;

  classInstructor!: BasicUserInfo;
}
@Injectable({
  providedIn: 'root',
})
export class ConflictClassAdapter implements Adapter<ConflictClass> {
  adapt(data: any): ConflictClass {
    const conflict = new ConflictClass();
    try {
      conflict.batchId = data?.batchId;
      conflict.batchName = data?.batchName;
      conflict.fromDate = data?.classFromDate;
      conflict.toDate = data?.classToDate;
      conflict.classId = data?.classId;
      conflict.classInstructor = data?.classInstructor
        ? new InstructorAdapter().adapt(data?.classInstructor)
        : new BasicUserInfo();
    } catch (e) {
      console.log(e);
    }
    return conflict;
  }
}
