import { Injectable } from '@angular/core';
import { Adapter } from '../utils/adapter';

export class PermissionActions {
  address!: string[];

  auth!: string[];

  batch!: string[];

  cart!: string[];

  class!: string[];

  employee!: string[];

  location!: string[];

  lookup!: string[];

  notification!: string[];

  onboarding!: string[];

  order!: string[];

  payment!: string[];

  reasons!: string[];

  reward!: string[];

  tenant!: string[];

  term!: string[];

  user!: string[];
}

@Injectable({
  providedIn: 'root',
})
export class PermissionActionAdapter implements Adapter<PermissionActions> {
  adapt(data: any): PermissionActions {
    const permission = new PermissionActions();
    try {
      permission.address = data?.address;
      permission.auth = data?.auth;
      permission.batch = data?.batch;
      permission.cart = data?.cart;
      permission.class = data?.class;
      permission.employee = data?.employee;
      permission.location = data?.location;
      permission.lookup = data?.lookup;
      permission.notification = data?.notification;
      permission.onboarding = data?.onboarding;
      permission.order = data?.order;
      permission.payment = data?.payment;
      permission.reasons = data?.reasons;
      permission.reward = data?.reward;
      permission.tenant = data?.tenant;
      permission.term = data?.term;
      permission.user = data?.user;
    } catch (error) {
      throw error;
    }
    return permission;
  }
}
