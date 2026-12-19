import { Injectable } from '@angular/core';
import { Adapter } from '../global/utils/adapter';
export enum CompanyInfoDayConstants {
  SUNDAY = 7,
  MONDAY = 1,
  TUESDAY = 2,
  WEDNESDAY = 3,
  THURSDAY = 4,
  FRIDAY = 5,
  SATURDAY = 6,
}
export class Profile {
  id!: string;

  firstName?: string;

  lastName?: string;

  mobileNumber?: string;

  email?: string;

  role?: string;

  convertUpdateInput(employeeData: Profile, data: any) {
    let employeeInput: any = {};
    employeeInput.first_name = employeeData?.firstName;
    employeeInput.last_name = employeeData?.lastName;
    employeeInput.user_id = data?.userId;
    employeeInput.role = data?.role;
    return employeeInput;
  }
}

export class CompanyInfo {
  timeZone?: string;

  day?: string;

  openTime?: string;

  closeTime?: string;

  companyName?: string;

  email?: string;

  mobileNumbers?: string;

  tax?: number;

  businessHours?: BusinessHours[];
}

export class BusinessHours {
  day?: number;

  timeFrames?: Timings[];
}
export class Timings {
  startTime?: string;

  endTime?: string;
}
@Injectable({
  providedIn: 'root',
})
export class ProfileAdapter implements Adapter<Profile> {
  adapt(data: any) {
    let profile = new Profile();
    profile.firstName = data.first_name ? data.first_name : '';
    profile.lastName = data.last_name ? data.last_name : '';
    profile.mobileNumber = data.mobile_number ? data.mobile_number : '';
    profile.email = data.email ? data.email : '';
    profile.id = data.id ? data.id : '';
    profile.role = data.role ? data.role : '';
    return profile;
  }
}

export class TimingsAdapter implements Adapter<Timings> {
  adapt(data: any) {
    let timings = new Timings();

    timings.startTime = this.splitHoursAndMinutes(data.start);
    timings.endTime = this.splitHoursAndMinutes(data.end);

    return timings;
  }

  splitHoursAndMinutes(time: string) {
    let hours = time.slice(0, 2);
    let minutes = time.slice(2, 4);
    return hours + ':' + minutes;
  }
}
export class BusinessHoursAdapter implements Adapter<BusinessHours> {
  adapt(data: any) {
    let businessHours = new BusinessHours();
    businessHours.day = data.dof ? data.dof : '';
    businessHours.timeFrames = data.timeframes
      ? data.timeframes.map((time: any) => {
          return new TimingsAdapter().adapt(time);
        })
      : [];
    return businessHours;
  }
}
@Injectable({
  providedIn: 'root',
})
export class CompanyInfoAdapter implements Adapter<CompanyInfo> {
  adapt(data: any) {
    let companyInfo = new CompanyInfo();
    if (data.hasOwnProperty('bussinesHours') && data.bussinesHours.length > 0) {
      companyInfo.businessHours = data.bussinesHours
        ? data.bussinesHours.map((businessHours: any) => {
            return new BusinessHoursAdapter().adapt(businessHours);
          })
        : [];
    }
    companyInfo.companyName = data.company ? data.company : '';
    companyInfo.timeZone = data.timeZone ? data.timeZone : '';
    companyInfo.email = data.mail ? data.mail : '';
    companyInfo.mobileNumbers = data.mobileNumbers ? data.mobileNumbers : '';
    companyInfo.tax = data.tax ? data.tax : '';

    return companyInfo;
  }
}
