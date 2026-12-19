import { Injectable } from '@angular/core';
import { Adapter } from 'src/app/global/utils/adapter';

export class User {
  id: string | undefined;

  role: string | undefined;

  email: string | undefined;

  name: string = '';

  jwtToken?: string;

  refreshToken?: string;

  displayLetters!: string;
  // username: string | undefined;
  //   firstName: string | undefined;
  //   lastName: string | undefined;
}

@Injectable({
  providedIn: 'root',
})
export class UserAdapter implements Adapter<User> {
  adapt(data: any): User {
    try {
      let user = new User();
      user.id = data.id ?? '';

      data.firstName = data.firstName.trim();
      data.lastName = data.lastName.trim();

      //name
      if (data.firstName && !data.lastName) {
        user.name = data.firstName;
        user.displayLetters = data.firstName[0];
      } else if (!data.firstName && !data.lastName) {
        user.name = '';
        user.displayLetters = 'U';
      } else if (!data.firstName && data.lastName) {
        user.name = data.lastName;
        user.displayLetters = data.lastName[0];
      } else {
        user.name = data.firstName + ' ' + data.lastName;
        user.displayLetters = data.firstName[0] + data.lastName[0];
      }
      user.email = data.email ? data.email : '';

      return user;
    } catch (e) {
      throw e;
    }
  }

  capitalizeFirstLetter(name: string) {
    return name.replace(/^./, name[0].toUpperCase());
  }
}
