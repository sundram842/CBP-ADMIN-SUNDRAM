import { Injectable } from '@angular/core';
import { Adapter } from 'src/app/global/utils/adapter';

export class EnrolledResponse {
  enrolledStudentResponse!: EnrolledStudents[];

  trialEnrollments?: number;

  paidEnrollments?: number;

  totalEnrollments!: number;

  totalRefundAmount?: number;
}
@Injectable({
  providedIn: 'root',
})
export class EnrolledResponseAdapter implements Adapter<EnrolledResponse> {
  adapt(data: any): EnrolledResponse {
    let Enrolled = new EnrolledResponse();
    try {
      Enrolled.enrolledStudentResponse = data?.enrolledStudentResponse
        ? data.enrolledStudentResponse.map((response: EnrolledStudents) =>
            // eslint-disable-next-line @typescript-eslint/no-use-before-define
            new EnrolledStudentsAdapters().adapt(response),
          )
        : [];
      Enrolled.paidEnrollments = data?.paidEnrollments;
      Enrolled.totalEnrollments = data?.totalEnrollments;
      Enrolled.totalRefundAmount = data?.totalRefundAmount;
      Enrolled.trialEnrollments = data?.trialEnrollments;
    } catch (e) {
      console.log(e);
    }
    return Enrolled;
  }
}
export class EnrolledStudents {
  id!: string;

  email?: string | null;

  displayName?: string | null;

  firstName?: string;

  lastName?: string;

  mobile?: string;

  source!: string;

  dob!: Date;

  gender!: string;

  orderDetails?: OrderDetails;

  lastModifiedBy?: LastModifiedBy;

  lastModifiedAt?: Date | null;

  createdAt?: Date;

  createdBy?: CreatedBy;

  refundAmount?: number | string;
}

@Injectable({
  providedIn: 'root',
})
export class EnrolledStudentsAdapters implements Adapter<EnrolledStudents> {
  adapt(data: any): EnrolledStudents {
    let enrolled = new EnrolledStudents();
    try {
      enrolled.id = data.id;
      enrolled.email = data.email;
      enrolled.displayName = data.displayName;
      enrolled.firstName = data.firstName;
      enrolled.lastName = data.lastName;
      enrolled.mobile = data.mobile;
      enrolled.source = data.source;
      enrolled.dob = new Date(data.dob);
      enrolled.gender = data.gender;
      enrolled.orderDetails = data.orderDetails;
      enrolled.lastModifiedBy = data?.lastModifiedBy
        ? // eslint-disable-next-line @typescript-eslint/no-use-before-define
          new LastModifiedByAdapter().adapt(data.lastModifiedBy)
        : undefined;
      enrolled.lastModifiedAt = data.lastModifiedAt
        ? new Date(data.lastModifiedAt)
        : null;
      enrolled.createdAt = new Date(data.createdAt);
      // eslint-disable-next-line @typescript-eslint/no-use-before-define
      enrolled.createdBy = new CreatedByAdapter().adapt(data.createdBy);
      enrolled.refundAmount = data?.refundAmount;
    } catch (e) {
      console.log(e);
    }
    return enrolled;
  }
}

export class CreatedBy {
  id!: string;

  firstName!: string;

  lastName!: string;

  displayName?: string;
}
@Injectable({
  providedIn: 'root',
})
export class CreatedByAdapter implements Adapter<CreatedBy> {
  adapt(data: any): CreatedBy {
    let createdBy = new CreatedBy();
    try {
      createdBy.id = data.id;
      createdBy.firstName = data.firstName;
      createdBy.lastName = data.lastName;
      createdBy.displayName = data.displayName;
    } catch (e) {
      console.log(e);
    }

    return createdBy;
  }
}

export class OrderDetails {
  id!: string;

  createdAt!: Date;

  plan: any;
}
@Injectable({
  providedIn: 'root',
})
export class OrderDetailsAdapter implements Adapter<OrderDetails> {
  adapt(data: any): OrderDetails {
    let orderDetailsBy = new OrderDetails();
    try {
      orderDetailsBy.id = data?.id;
      orderDetailsBy.createdAt = data?.createdAt;
      orderDetailsBy.plan = data?.plan;
    } catch (e) {
      console.log(e);
    }
    return orderDetailsBy;
  }
}
export class LastModifiedBy {
  id!: string;

  firstName?: string;

  lastName?: string;

  displayName?: string;
}
export class LastModifiedByAdapter implements Adapter<LastModifiedBy> {
  adapt(data: any): LastModifiedBy {
    let lastModifiedBy = new LastModifiedBy();
    try {
      lastModifiedBy.id = data?.id;
      lastModifiedBy.firstName = data?.firstName;
      lastModifiedBy.lastName = data?.lastName;
      lastModifiedBy.displayName = data?.displayName;
    } catch (e) {
      console.log(e);
    }
    return lastModifiedBy;
  }
}
