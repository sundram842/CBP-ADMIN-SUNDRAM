import { Injectable } from '@angular/core';
import { Adapter } from 'src/app/global/utils/adapter';
import { Location } from 'src/app/location/models/location';

export class BasicUserInfo {
  id?: string;

  firstName!: string;

  lastName!: string;

  displayName!: string;

  displayLetters?: string;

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
      this.displayName = String(this.id);
    }
  }
}

export class User extends BasicUserInfo {
  email!: string;

  maskedEmail!: string;

  contactNumber!: string;

  maskedContactNumber!: string;

  gender!: string;

  dob?: Date;

  relation!: string;

  age!: number;

  isPrimary!: boolean;

  isStudent!: boolean;

  address!: Location;

  updatedAt!: Date;

  updatedBy!: BasicUserInfo;

  createdBy!: string;

  createdAt!: Date;

  role?: string;

  location?: number;

  referralCode!: string;

  referralLimitReached!: boolean;

  referralLimit!: number;

  isEmailVerified!: boolean;

  lastUsedLocation?: LastUsedLocation;
}
export class LastUsedLocation {
  id!: string;

  displayName!: string;
}

export class UserEligibility extends User {
  eligible?: boolean;

  reasons?: string[];
}

@Injectable({
  providedIn: 'root',
})
export class EligibleUserAdapter implements Adapter<UserEligibility> {
  adapt(data: any): UserEligibility {
    const eligibleUser = new UserEligibility();
    try {
      eligibleUser.id = data?.id;
      eligibleUser.email = data?.email;
      eligibleUser.contactNumber = data?.contactNumber;
      eligibleUser.firstName = data?.firstName;
      eligibleUser.lastName = data?.lastName;
      eligibleUser.setDisplayName(data?.displayName);
      eligibleUser.gender = data?.gender;
      eligibleUser.dob = new Date(data?.dob);
      if (data?.dob) {
        const today: Date = new Date();
        const birthDate: Date = new Date(data?.dob);
        eligibleUser.age = today.getFullYear() - birthDate.getFullYear();
      }
      eligibleUser.eligible = data?.eligible;
      eligibleUser.reasons = data?.reasons;
      eligibleUser.relation = data?.relation;
      eligibleUser.isPrimary = data?.isPrimary;
      eligibleUser.isStudent = data?.isStudent;
    } catch (e) {
      console.log(e);
    }
    return eligibleUser;
  }
}

@Injectable({
  providedIn: 'root',
})
export class LastUsedLocationAdapter implements Adapter<LastUsedLocation> {
  adapt(data: any): LastUsedLocation {
    const lastLocation = new LastUsedLocation();
    try {
      lastLocation.id = data?.id;
      lastLocation.displayName = data?.displayName;
    } catch (e) {
      console.log(e);
    }
    return lastLocation;
  }
}
