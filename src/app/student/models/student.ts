import { Injectable } from '@angular/core';
import { Batch, BatchAdapter } from 'src/app/batch/models/batch.model';

import { Adapter } from 'src/app/global/utils/adapter';

export class Students {
  studentId!: string;

  firstName!: string;

  lastName!: string;

  displayName!: string;

  age!: number;

  email?: string;

  status!: string;

  enrolledBatchesCount!: number;

  studentBatches!: Batch;

  setDisplayName(displayName: string): void {
    if (displayName) {
      this.displayName = displayName;
      return;
    }
    if (this.firstName && this.lastName) {
      this.displayName = `${this.firstName} ${this.lastName}`;
    } else if (this.lastName && !this.firstName) {
      this.displayName = this.lastName;
    } else if (this.firstName && !this.lastName) {
      this.displayName = this.firstName;
    } else {
      this.displayName = this.studentId;
    }
  }
}

@Injectable({
  providedIn: 'root',
})
export class StudentAdapter implements Adapter<Students> {
  adapt(data: any): Students {
    {
      const student = new Students();
      try {
        student.studentId = data?.studentId;
        student.firstName = data?.firstName;
        student.lastName = data?.lastName;
        student.setDisplayName(data?.displayName);
        student.age = data?.age;
        student.email = data?.email;
        student.status = data?.status;
        student.enrolledBatchesCount = data?.enrolledBatchesCount;
        student.studentBatches = data?.studentBatches
          ? new BatchAdapter().adapt(data?.studentBatches)
          : new Batch();
      } catch (e) {
        console.log(e);
      }
      return student;
    }
  }
}
