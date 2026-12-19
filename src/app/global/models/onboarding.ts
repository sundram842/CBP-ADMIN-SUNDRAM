import { Injectable } from '@angular/core';
import { Adapter } from 'src/app/global/utils/adapter';

export class Register {
  firstName!: string;

  lastName!: string;

  email!: string;

  mobile?: string;

  password!: string;

  registerSource?: string;

  dob?: string;

  gender?: string;

  referralCode?: string;

  static bindFormData(
    formData: any,
    registerSource: string,
    userEmail: string,
  ): Register {
    const register = new Register();
    register.firstName = formData.firstName;
    register.lastName = formData.lastName;
    register.email = userEmail;
    register.mobile = formData.contactNo;
    register.password = formData.set_password?.password;
    register.registerSource = registerSource;
    register.dob = formData.dob;
    register.referralCode = formData.referralCode;
    register.gender = formData.gender.toLowerCase();

    return register;
  }

  // constructor(onboardingResult?: any) {
  //   if (!onboardingResult) {
  //     return;
  //   }

  //   this.firstName = onboardingResult.firstName;
  //   this.lastName = onboardingResult.lastName;
  //   this.email = onboardingResult.email;
  //   this.mobile = onboardingResult.mobile;
  //   this.password = onboardingResult.password;
  //   this.registerSource = this.registerSource;
  //   this.isStudent = onboardingResult.isStudent;
  //   this.dob = onboardingResult.dob;
  //   this.gender = onboardingResult.gender;
  // }
}

@Injectable({
  providedIn: 'root',
})
export class RegisterAdapter implements Adapter<Register> {
  adapt(data: any): Register {
    const register = new Register();
    try {
      register.firstName = data.firstName;
      register.lastName = data.lastName;
      register.email = data.email;
      register.mobile = data.mobile;
      register.password = data.password;
      register.registerSource = data.registerSource;
      // register.isStudent = data.isStudent;
      register.dob = data.dob;
      register.gender = data.gender;
    } catch (e) {
      console.log(e);
      throw e;
    }
    return register;
  }
}

export class Onboarding {
  howDidYouHear?: string;

  streetNumber!: number;

  streetName!: string;

  suite!: string;

  city?: string;

  stateCode!: string;

  postalCode?: number;

  constructor(onboardingResult?: any) {
    if (!onboardingResult) {
      return;
    }

    this.howDidYouHear = onboardingResult.howDidYouHear;
    this.streetName = onboardingResult.address?.addressLine1;
    this.suite = onboardingResult.address?.addressLine2;
    this.city = onboardingResult.address?.city;
    this.stateCode = onboardingResult.address?.state;
    this.postalCode = onboardingResult.address?.postalCode;
  }
}
@Injectable({
  providedIn: 'root',
})
export class OnboardingAdapter implements Adapter<Onboarding> {
  adapt(data: any): Onboarding {
    const onboarding = new Onboarding();
    try {
      onboarding.howDidYouHear = data.howDidYouHear;
      onboarding.streetName = data.street;
      onboarding.suite = data.suite;
      onboarding.city = data.city;
      onboarding.stateCode = data.stateCode;
      onboarding.postalCode = data.postalCode;
    } catch (e) {
      console.log(e);
      throw e;
    }
    return onboarding;
  }
}
