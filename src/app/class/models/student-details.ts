import { Injectable } from '@angular/core';
import { Adapter } from 'src/app/global/utils/adapter';
import { Address, AddressAdapter } from './address';

export class UpdatedBy {
  id!: number;

  firstName!: string;

  displayName!: string;

  lastName!: string;
}
@Injectable({
  providedIn: 'root',
})
export class UpdatedByAdapter implements Adapter<UpdatedBy> {
  adapt(data: any): UpdatedBy {
    const updatedBy = new UpdatedBy();
    try {
      updatedBy.id = data?.id;
      updatedBy.firstName = data?.firstName;
      updatedBy.displayName = data?.displayName;
      updatedBy.lastName = data?.lastName;
    } catch (e) {
      console.log(e);
      throw e;
    }
    return updatedBy;
  }
}

export class StudentDetails {
  firstName!: string;

  lastName!: string;

  gender!: string;

  allergies!: string;

  email!: string;

  mobile?: string;

  address!: Address;

  rewards!: number;

  currentBatchTotalClasses?: number;

  currentBatchAttendedClasses?: number;

  lastUpdatedBy?: UpdatedBy;

  lastUpdatedAt?: Date;

  memberCreatedAt?: Date;

  age!: number;

  firstEnrolledOn?: Date;

  currentBatchRemainingClasses?: number;

  previousBatchTotalClasses?: number;

  previousBatchAttendedClasses?: number;
}

@Injectable({
  providedIn: 'root',
})
export class StudentDetailsAdapter implements Adapter<StudentDetails> {
  adapt(data: any): StudentDetails {
    const studentDetails = new StudentDetails();
    try {
      studentDetails.firstName = data?.firstName;
      studentDetails.lastName = data?.lastName;
      studentDetails.gender = data?.gender;
      studentDetails.allergies = data?.allergies;

      studentDetails.email = data?.email;
      studentDetails.address = data?.address
        ? new AddressAdapter().adapt(data?.address)
        : new Address();
      studentDetails.rewards = data?.rewards;
      studentDetails.currentBatchTotalClasses = data?.currentBatchTotalClasses;

      studentDetails.currentBatchAttendedClasses =
        data?.currentBatchAttendedClasses;
      studentDetails.lastUpdatedBy = data?.lastUpdatedBy
        ? new UpdatedByAdapter().adapt(data?.lastUpdatedBy)
        : new UpdatedBy();
      studentDetails.lastUpdatedAt = data?.lastUpdatedAt;
      studentDetails.memberCreatedAt = data?.memberCreatedAt;

      studentDetails.age = data?.age;
      studentDetails.firstEnrolledOn = data?.firstEnrolledOn;
      studentDetails.currentBatchRemainingClasses =
        data?.currentBatchRemainingClasses;

      studentDetails.previousBatchTotalClasses =
        data?.previousBatchTotalClasses;
      studentDetails.previousBatchAttendedClasses =
        data?.previousBatchAttendedClasses;
      studentDetails.mobile = data?.mobile;
    } catch (e) {
      console.log(e);
      throw e;
    }
    return studentDetails;
  }
}
