import { Adapter } from 'src/app/global/utils/adapter';
import { BasicUserInfo } from './eligible-user';
import { InstructorAdapter } from 'src/app/batch/models/batch.model';
import { Injectable } from '@angular/core';

export class BatchAvailableInstructors {
  eligible!: boolean;

  instructor?: BasicUserInfo;

  additionalInfo?: AdditionalInfo;
}

export class AdditionalInfo {
  classId?: number;

  batchId?: number;
}
export class AdditionalInfoAdapter implements Adapter<AdditionalInfo> {
  adapt(data: any): AdditionalInfo {
    const info = new AdditionalInfo();
    info.batchId = data.batchId;
    info.classId = data.classId;
    return info;
  }
}
@Injectable({
  providedIn: 'root',
})
export class BatchAvailableInstructorAdapter
  implements Adapter<BatchAvailableInstructors>
{
  adapt(data: any): BatchAvailableInstructors {
    const instructors = new BatchAvailableInstructors();
    instructors.eligible = data.eligible;
    instructors.instructor = data.instructor
      ? new InstructorAdapter().adapt(data.instructor)
      : new BasicUserInfo();
    instructors.additionalInfo = data.additionalInfo
      ? new AdditionalInfoAdapter().adapt(data.additionalInfo)
      : new AdditionalInfo();
    return instructors;
  }
}

export class ClassAvailableInstructor {
  id!: number;

  email!: string;

  firstName?: string;

  lastName?: string;

  displayName?: string;

  contactNumber?: string;

  gender?: string;

  isStudent?: string;

  dob?: string;
}
@Injectable({
  providedIn: 'root',
})
export class ClassAvailableInstructorAdapter
  implements Adapter<ClassAvailableInstructor>
{
  adapt(data: any): ClassAvailableInstructor {
    const instructors = new ClassAvailableInstructor();
    try {
      instructors.id = data?.id;
      instructors.displayName =
        data?.displayName ??
        `${data?.firstName ?? ''} ${data?.lastName ?? ''}`.trim();
      instructors.email = data?.email;
      instructors.gender = data?.gender;
      instructors.isStudent = data?.isStudent;
      instructors.contactNumber = data?.contactNumber;
    } catch (e) {
      console.log(e);
    }
    return instructors;
  }
}
