import { Injectable } from '@angular/core';
import { Adapter } from '../utils/adapter';

export enum HeaderLink {
  classes,
  dashboard,
  invite,
  changePassword,
  notifications,
  profile,
}

export interface GenericResponse<T> {
  success: boolean;
  data?: T;
  message?: string;
}

export interface GenericArrayResponse<T> {
  success: boolean;
  data?: T[];
  message?: string;
}

export interface LookupData {
  key: string;
  value: string;
  isShow?: boolean;
}

export interface StateInfo {
  id: number;
  name: string;
  state_code: string;
  latitude: string;
  longitude: string;
  type: string;
}
export enum MemberBasicInfo {
  MEMBER_DETAILS = 'member details',
  PROFILE = 'profile',
}

export enum Gender {
  MALE = 'male',
  FEMALE = 'female',
  OTHER = 'other',
}

export enum AppointmentContext {
  APPOINTMENTS = 'appointments',
  APPOINTMENTS_VIEW_ALL = 'appointment view all',
  MEMBERS_APPOINTMENT_LIST = 'members appointment list',
}

export enum InvoiceContext {
  INVOICES = 'invoices',
  INVOICES_LIST = 'invoices list',
}

export enum EnrollmentStatus {
  PAID = 'paid',
  INITIATED = 'initiated',
  FAILED = 'failed',
}

export enum InvoiceError {
  INVALID_ID = 'error_order_id_invalid',
}

export enum Items {
  REGISTRATION = 'registration',
}

export enum EnrollmentContext {
  ENROLLMENTS = 'invoices',
  ENROLLMENTS_LIST = 'invoices list',
}

export enum MemberContext {
  MEMBERS = 'members',
  MEMBERS_LIST = 'member list',
}
export enum Title {
  APPOINTMENTS = 'Appointments',
  INVOICES = 'Orders',
  UPCOMING_CLASSES = 'Upcoming Classes',
}

export enum Genders {
  MALE = 'Male',
  MALE_VALUE = 'male',
  FEMALE = 'Female',
  FEMALE_VALUE = 'female',
  OTHERS = 'Others',
  OTHERS_VALUE = 'others',
}

export enum Invoice {
  SUCCEDDED = 'succedded',
  FAILED = 'failed',
}

export enum AppointmentSource {
  TRIAL = 'trial',
  PAID = 'paid',
}

export enum AppointmentData {
  CANCELLED = 'cancelled',
}

export enum AppointmentDetailErrorMessage {
  INVALID_CLASS_ID = 'error_class_id_not_valid',
  INVALID_IMPERSONATION_ID = 'error_invalid_impersonation_id',
  CLASS_NOT_FOUND = 'error_class_not_found_with_user',
}

export enum AppointmentErrorMessage {
  INVALID_USER_GROUP = 'error_imperson_must_be_user_group',
  INVALID_IMPERSONATION_ID = 'error_invalid_impersonation_id',
  USER_GROUP_NOT_FOUND = 'error_user_group_not_found',
  STUDENT_BATCH_NOT_FOUND = 'error_student_batch_not_found',
}

@Injectable({
  providedIn: 'root',
})
export class LookupAdapter implements Adapter<LookupData> {
  adapt(data: any): LookupData {
    let lookup: LookupData = {} as LookupData;
    lookup.key = String(data.key);
    lookup.value = String(data.value);
    return lookup;
  }
}

@Injectable({
  providedIn: 'root',
})
export class StateAdapter implements Adapter<LookupData> {
  adapt(data: any): LookupData {
    let lookup: LookupData = {} as LookupData;
    lookup.key = String(data.state_code);
    lookup.value = String(data.name);
    return lookup;
  }
}
@Injectable({
  providedIn: 'root',
})
export class MembersList implements Adapter<LookupData> {
  adapt(data: any): LookupData {
    let lookup: LookupData = {} as LookupData;
    lookup.key = String(data.id);
    if (!data.displayName) {
      if (data.firstName && data.lastName) {
        lookup.value = String(`${data.firstName} ${data.lastName}`);
      } else if (data.lastName && !data.firstName) {
        lookup.value = String(data.lastName);
      } else if (data.firstName && !data.lastName) {
        lookup.value = String(data.firstName);
      } else {
        lookup.value = String(data.id);
      }
    } else {
      lookup.value = String(data.displayName);
    }

    return lookup;
  }
}
