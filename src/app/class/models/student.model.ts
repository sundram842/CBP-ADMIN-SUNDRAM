import { Injectable } from '@angular/core';
import { Adapter } from 'src/app/global/utils/adapter';
export class Student {
  id!: number;

  name!: string;

  age!: number;

  gender!: string;
}
@Injectable({
  providedIn: 'root',
})
export class StudentAdapter implements Adapter<Student> {
  adapt(data: any): Student {
    const student = new Student();
    try {
    } catch (e) {
      student.id = data?.id;
      student.name = data?.name;
      student.age = data?.age;
      student.gender = data?.gender;
    }
    return student;
  }
}

export class StudentAttendanceList {
  fromDate!: Date;

  attended!: string;

  endDate!: Date;
}
@Injectable({
  providedIn: 'root',
})
export class StudentAttendanceAdapterList
  implements Adapter<StudentAttendanceList>
{
  adapt(data: any): StudentAttendanceList {
    let attendance = new StudentAttendanceList();
    try {
      attendance.fromDate = new Date(data?.fromDate);
      attendance.attended = data?.attended;
      attendance.endDate = new Date(data?.endDate);
    } catch (e) {
      console.log(e);
    }

    return attendance;
  }
}

export class StudentsBatches {
  batchId!: number;

  batchTitle!: string;

  batchCode!: string;

  termTitle!: string;

  termCode!: string;
}

@Injectable({
  providedIn: 'root',
})
export class StudentsBatchesAdapter implements Adapter<StudentsBatches> {
  adapt(data: any): StudentsBatches {
    const batch = new StudentsBatches();
    try {
      batch.batchId = data?.batchId;
      batch.batchTitle = data?.batchTitle;
      batch.termCode = data?.termCode;
      batch.termTitle = data?.termTitle;
      batch.batchCode = data?.batchCode;
    } catch (e) {
      console.log(e);
    }
    return batch;
  }
}

export class Reward {
  userId!: string;

  creditPoints!: number;
}

@Injectable({
  providedIn: 'root',
})
export class RewardAdapter implements Adapter<Reward> {
  adapt(data: any): Reward {
    const reward = new Reward();
    try {
      reward.userId = data?.userId;
      reward.creditPoints = data?.creditPoints;
    } catch (e) {
      console.log(e);
    }
    return reward;
  }
}

export class StudentDetails {
  id!: string;

  email!: string;

  age!: number;

  gender!: string;

  mobile!: string;

  displayName?: string;

  firstName!: string;

  lastName!: string;

  setDisplayName(): void {
    if (this.displayName) {
      return;
    }
    if (this.firstName && this.lastName) {
      this.displayName = `${this.firstName} ${this.lastName}`;
    } else if (this.lastName && !this.firstName) {
      this.displayName = this.lastName;
    } else if (this.firstName && !this.lastName) {
      this.displayName = this.firstName;
    } else {
      this.displayName = String(this.id);
    }
  }
}

export class EligibleStudentDetailsAdapter implements Adapter<StudentDetails> {
  adapt(data: any): StudentDetails {
    const details = new StudentDetails();
    try {
      details.id = data?.id;
      details.firstName = data?.firstName;
      details.age = data?.dob
        ? new Date().getFullYear() - new Date(data?.dob).getFullYear()
        : 0;
      details.lastName = data?.lastName;
      details.displayName = data?.displayName;
      details.setDisplayName();
      details.email = data?.email;
      details.gender = data?.gender;
      details.mobile = data?.mobile;
    } catch (e) {
      console.log(e);
    }

    return details;
  }
}

export class StudentsForTrialJoin {
  studentDetails!: StudentDetails;

  isOwner?: boolean;

  ownerDetails!: StudentDetails;
}
@Injectable({
  providedIn: 'root',
})
export class EligibleStudnetsForJoinTrialList
  implements Adapter<StudentsForTrialJoin>
{
  adapt(data: any): StudentsForTrialJoin {
    const student = new StudentsForTrialJoin();
    try {
      student.studentDetails = data?.studentDetails
        ? new EligibleStudentDetailsAdapter().adapt(data?.studentDetails)
        : new StudentDetails();
      student.isOwner = data?.isOwner;
      student.ownerDetails = data?.ownerDetails
        ? new EligibleStudentDetailsAdapter().adapt(data?.ownerDetails)
        : new StudentDetails();
    } catch (e) {
      console.log(e);
    }
    return student;
  }
}

export class GetConflictClass {
  batchTitle?: string;

  classFromTime?: Date;

  classToTime?: Date;

  classId?: number;

  classNo?: number;
}
export class GetConflictClassAdapter implements Adapter<GetConflictClass> {
  adapt(data: any): GetConflictClass {
    const classes = new GetConflictClass();
    try {
      classes.batchTitle = data?.batchTitle;
      classes.classFromTime = data?.classFromTime;
      classes.classToTime = data?.classToTime;
      classes.classId = data?.classId;
    } catch (e) {
      console.log(e);
    }
    return classes;
  }
}

export class ConflictClasses {
  firstName?: string;

  lastName?: string;

  studentId?: string;

  conflictBatches!: GetConflictClass;
}
@Injectable({
  providedIn: 'root',
})
export class ConflictClassesAdapter implements Adapter<ConflictClasses> {
  adapt(data: any): ConflictClasses {
    const classes = new ConflictClasses();
    try {
      classes.firstName = data?.firstName;
      classes.lastName = data?.lastName;
      classes.studentId = data?.studentId;
      classes.conflictBatches = data?.conflictBatches
        ? data?.conflictBatches.map((value: any) =>
            new GetConflictClassAdapter().adapt(value),
          )
        : new GetConflictClass();
    } catch (e) {
      console.log(e);
    }
    return classes;
  }
}
