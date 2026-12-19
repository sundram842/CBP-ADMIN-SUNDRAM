// import { Injectable } from '@angular/core';
// import { Adapter } from '../utils/adapter';

// export class Permission {
//   address!: string[];

//   auth!: string[];

//   batch!: string[];

//   cart!: string[];

//   class!: string[];

//   employee!: string[];

//   location!: string[];

//   lookup!: string[];

//   notification!: string[];

//   onboarding!: string[];

//   order!: string[];

//   payment!: string[];

//   reasons!: string[];

//   reward!: string[];

//   tenant!: string[];

//   term!: string[];

//   user!: string[];

//   role!: string;

//   userId!: string;
// }
// @Injectable({
//   providedIn: 'root',
// })
// export class PermissionAdapter implements Adapter<Permission> {
//   adapt(data: any): Permission {
//     const permission = new Permission();
//     try {
//       permission.address = data?.address;
//       permission.auth = data?.auth;
//       permission.batch = data?.batch;
//       permission.cart = data?.cart;
//       permission.class = data?.class;
//       permission.employee = data?.employee;
//       permission.location = data?.location;
//       permission.lookup = data?.lookup;
//       permission.notification = data?.notification;
//       permission.onboarding = data?.onboarding;
//       permission.order = data?.order;
//       permission.payment = data?.payment;
//       permission.reasons = data?.reasons;
//       permission.reward = data?.reward;
//       permission.tenant = data?.tenant;
//       permission.term = data?.term;
//       permission.user = data?.user;
//       permission.role = data?.role;
//       permission.userId = data?.userId;
//     } catch (error) {
//       throw error;
//     }
//     return permission;
//   }
// }

import { Injectable } from '@angular/core';
import { Adapter } from '../utils/adapter';
import {
  PermissionActionAdapter,
  PermissionActions,
} from './permission-action';

export class Permission {
  role!: string;

  userId!: string;

  actions!: PermissionActions;
}
@Injectable({
  providedIn: 'root',
})
export class PermissionAdapter implements Adapter<Permission> {
  adapt(data: any): Permission {
    const permission = new Permission();
    try {
      permission.role = data?.role;
      permission.userId = data?.userId;
      permission.actions = data?.actions
        ? new PermissionActionAdapter().adapt(data?.actions)
        : new PermissionActions();
    } catch (error) {
      throw error;
    }
    return permission;
  }
}
