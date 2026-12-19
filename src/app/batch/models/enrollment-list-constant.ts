import { Injectable } from '@angular/core';
import { Adapter } from 'src/app/global/utils/adapter';
import { StudentDetails } from './batch-constant';
import { User, UserAdapter } from './user';
import { Plan, PlanAdapter } from './plan';
import { ClassAttendanceEnum } from 'src/app/class/models/class.model';

export class EnrollmentDetails extends StudentDetails {
  source?: string;

  allocationStatus?: string;

  unPaid?: boolean;

  orderDetails?: OrderDetails;

  error?: string;

  lastModifiedBy?: User;

  lastModifiedAt?: Date;

  createdAt?: Date;

  createdBy?: User;

  studentDetails?: StudentDetails;

  attendanceStatus?: ClassAttendanceEnum;

  classDetails?: {
    from: Date;
    to: Date;
  };

  setDisplayNameForEnrollment(
    displayName: string,
    firstName: string,
    lastName: string,
  ): void {
    if (displayName) {
      this.displayName = displayName;
      return;
    }
    if (firstName && lastName) {
      this.displayName = `${firstName} ${lastName}`;
    } else if (lastName && !firstName) {
      this.displayName = this.lastName;
    } else if (firstName && !lastName) {
      this.displayName = this.firstName;
    } else {
      this.displayName = String(this.id);
    }
  }
}

export class OrderDetails {
  id?: string;

  createdAt?: Date;

  plan?: Plan;
}

@Injectable({
  providedIn: 'root',
})
export class OrderDetailsAdapter implements Adapter<OrderDetails> {
  adapt(data: any): OrderDetails {
    const orderDetails = new OrderDetails();
    try {
      orderDetails.id = data.id;
      orderDetails.createdAt = data.createdAt;
      orderDetails.plan = data.plan
        ? new PlanAdapter().adapt(data.plan)
        : new Plan();
    } catch (e) {
      console.log(e);
    }
    return orderDetails;
  }
}
@Injectable({
  providedIn: 'root',
})
export class EnrollmentAdapter implements Adapter<EnrollmentDetails> {
  adapt(data: any): EnrollmentDetails {
    const enrollmentList = new EnrollmentDetails();
    try {
      enrollmentList.id = data?.id;
      enrollmentList.email = data?.email;
      enrollmentList.dob = new Date(data?.dob);
      if (data?.dob) {
        const today: Date = new Date();
        const birthDate: Date = new Date(data?.dob);
        enrollmentList.age = today.getFullYear() - birthDate.getFullYear();
      }
      enrollmentList.gender = data?.gender;
      enrollmentList.mobile = data?.mobile;
      enrollmentList.firstName = data?.firstName;
      enrollmentList.lastName = data?.lastName;
      enrollmentList.setDisplayNameForEnrollment(
        data?.displayName,
        data?.firstName,
        data?.lastName,
      );
      enrollmentList.source = data?.source;
      enrollmentList.unPaid = data?.unPaid;
      enrollmentList.allocationStatus = data?.allocationStatus;
      enrollmentList.orderDetails = data?.orderDetails
        ? new OrderDetailsAdapter().adapt(data?.plan)
        : new OrderDetails();
      enrollmentList.error = data?.error;
      enrollmentList.lastModifiedBy = data?.lastModifiedBy
        ? new UserAdapter().adapt(data?.lastModifiedBy)
        : new User();
      enrollmentList.lastModifiedAt = data?.lastModifiedAt;
      enrollmentList.createdAt = data?.createdAt;
      enrollmentList.createdBy = data?.createdBy
        ? new UserAdapter().adapt(data?.createdBy)
        : new User();
    } catch (e) {
      console.log(e);
    }
    return enrollmentList;
  }
}

export class AllocateStudent {
  success?: string;

  studentId?: string;

  batchStudentId?: OrderDetails;

  error?: string;
}

@Injectable({
  providedIn: 'root',
})
export class AllocateStudentAdapter implements Adapter<AllocateStudent> {
  adapt(data: any): AllocateStudent {
    const allocateStudent = new AllocateStudent();
    try {
      allocateStudent.success = data?.success;
      allocateStudent.studentId = data?.studentId;
      allocateStudent.batchStudentId = data?.batchStudentId;
      allocateStudent.error = data?.error;
    } catch (e) {
      console.log(e);
    }
    return allocateStudent;
  }
}
