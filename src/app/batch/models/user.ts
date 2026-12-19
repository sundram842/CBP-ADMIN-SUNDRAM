import { Injectable } from '@angular/core';
import { Adapter } from '../../global/utils/adapter';
export class User {
  id!: number;

  firstName?: string;

  lastName?: string;

  displayName?: string;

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
@Injectable({
  providedIn: 'root',
})
export class UserAdapter implements Adapter<User> {
  adapt(data: any): User {
    const user = new User();
    try {
      user.id = data.id;
      user.firstName = data.firstName;
      user.lastName = data.lastName;
      user.displayName = data.displayName;
      user.setDisplayName();
    } catch (e) {
      console.log(e);
      throw e;
    }
    return user;
  }
}
