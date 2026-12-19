import { Injectable } from '@angular/core';
import {
  EligibilityCriteria,
  EligibilityCriteriaAdapter,
} from 'src/app/batch/models/eligibility-criteria';
import { Adapter } from 'src/app/global/utils/adapter';
import { LocationAdapter, Location } from 'src/app/location/models/location';
import { BasicUserInfoAdapter } from 'src/app/user/models/basic-info';
import { BasicUserInfo } from 'src/app/user/models/eligible-user';

export enum ClassAttendanceEnum {
  PRESENT = 'present',
  ADSENT = 'absent',
  KICKED_OUT = 'kicked_out',
  LEFT_EATLY = 'left_early',
  DELAYED_ENTRY = 'delayed_entry',
}

export enum ClassStatusEnum {
  YET_TO_START = 'yet_to_start',
  COMPLETED = 'completed',
  CANCELLED = 'cancelled',
  ONGOING = 'ongoing',
}

export class ClassEnrollments {
  totalEnrollments!: number;

  trialEnrollments!: number;

  paidEnrollments!: number;
}

@Injectable({
  providedIn: 'root',
})
export class ClassEnrollmentsAdapter implements Adapter<ClassEnrollments> {
  adapt(data: any): ClassEnrollments {
    const classEnrollments = new ClassEnrollments();
    try {
      classEnrollments.totalEnrollments = data?.totalEnrollments;
      classEnrollments.trialEnrollments = data?.trialEnrollments;
      classEnrollments.paidEnrollments = data?.paidEnrollments;
    } catch (e) {
      console.log(e);
    }
    return classEnrollments;
  }
}

export class ClassAttendence {
  absentStudents!: number;

  presentStudents!: number;
}

@Injectable({
  providedIn: 'root',
})
export class ClassAttendenceAdapter implements Adapter<ClassAttendence> {
  adapt(data: any): ClassAttendence {
    const classAttendence = new ClassAttendence();
    try {
      classAttendence.absentStudents = data?.absentStudents;
      classAttendence.presentStudents = data?.presentStudents;
    } catch (e) {
      console.log(e);
    }
    return classAttendence;
  }
}

export class Session {
  id!: number;

  title!: string;

  description!: string;

  location?: Location;

  startTime!: Date;

  endTime!: Date;

  sessionDate!: Date;

  instructor?: BasicUserInfo;

  studentsCount!: number;

  status!: ClassStatusEnum;

  start!: Date;

  end!: Date;

  eligibilityCriteria!: EligibilityCriteria[];

  batchId?: number;

  classNotifications!: number;

  classEnrollments!: ClassEnrollments;

  classAttendence!: ClassAttendence;

  classNumber!: number;

  isTrial?: boolean;

  trialStatus?: boolean;
}
@Injectable({
  providedIn: 'root',
})
export class SessionAdapter implements Adapter<Session> {
  adapt(data: any): Session {
    let session = new Session();
    let locationAdapter = new LocationAdapter();
    let basicUserAdapter = new BasicUserInfoAdapter();
    let eligibilityCriteriaAdapter = new EligibilityCriteriaAdapter();
    try {
      session.id = data?.id;
      session.title = data?.title;
      session.description = data?.description ?? '';
      session.location = data?.location
        ? locationAdapter.adapt(data?.location)
        : undefined;
      session.startTime = new Date(data?.from);
      session.endTime = new Date(data?.to);
      session.start = new Date(data?.from);
      session.end = new Date(data?.to);
      session.classNumber = data.classNumber;
      session.instructor = data?.instructor
        ? basicUserAdapter.adapt(data?.instructor)
        : undefined;
      session.studentsCount =
        data?.totalExpectedStudents ?? data?.enrolledStudents?.length;
      session.status = data?.status;
      session.batchId = data?.batchId;
      session.classNotifications = data?.classNotifications;
      session.classEnrollments = data?.classEnrollments
        ? new ClassEnrollmentsAdapter().adapt(data?.classEnrollments)
        : new ClassEnrollments();
      session.classAttendence = data?.classAttendence
        ? new ClassAttendenceAdapter().adapt(data?.classAttendence)
        : new ClassAttendence();
      session.isTrial = data?.isTrialAllowed;
      session.eligibilityCriteria = data?.eligibilityCriteria
        ? (data.eligibilityCriteria as any[]).map((criteria) =>
            eligibilityCriteriaAdapter.adapt(criteria),
          )
        : [];
      session.trialStatus = data?.trialClass;
    } catch (e) {
      console.log(e);
    }
    return session;
  }
}

export class StudentAttendance {
  studentId!: string;

  attendanceStatus!: ClassAttendanceEnum;

  lastModifiedBy?: BasicUserInfo;

  lastModifiedAt?: Date;
}

@Injectable({
  providedIn: 'root',
})
export class StudentAttendanceAdapter implements Adapter<StudentAttendance> {
  adapt(data: any): StudentAttendance {
    let studentAttendance = new StudentAttendance();
    studentAttendance.studentId = data?.studentId;
    studentAttendance.attendanceStatus = data?.attendanceStatus;
    studentAttendance.lastModifiedAt = data?.last_modified_at;
    studentAttendance.lastModifiedBy = data?.last_modified_by;
    return studentAttendance;
  }
}
