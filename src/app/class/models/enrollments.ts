import { Injectable } from '@angular/core';
import { Adapter } from 'src/app/global/utils/adapter';

export class EnrollmentAddress {
  id!: number;

  streetNumber?: string | null;

  suite?: string;

  streetName?: string;

  city?: string;

  stateCode?: string;

  postalCode?: string;

  countryCode?: string;

  latitude?: number | null;

  longitude?: number | null;

  landmark?: string | null;

  lastModifiedBy?: string | null;

  lastModifiedAt?: string | null;

  locationFullName!: string;
}

export class EnrollmentLocationAdapter implements Adapter<EnrollmentAddress> {
  adapt(data: any): EnrollmentAddress {
    const location = new EnrollmentAddress();
    try {
      location.id = data?.id;
      location.streetName = data?.street_name;
      location.streetNumber = data?.street_number;
      location.city = data?.city;
      location.stateCode = data?.state_code;
      location.postalCode = data?.postal_code;
      location.countryCode = data?.country_code;
      location.landmark = data?.landmark;
      location.lastModifiedAt = data?.last_modified_at;
      location.lastModifiedBy = data?.last_modified_by;

      let locationName = '';
      if (location) {
        const propertiesToInclude: (keyof EnrollmentAddress)[] = [
          'streetName',
          'streetNumber',
          'city',
          'stateCode',
          'countryCode',
          'postalCode',
        ];
        locationName = propertiesToInclude
          .map((property) => location[property])
          .filter((value) => value)
          .join(', ');

        location.locationFullName = locationName;
      }
    } catch (e) {
      console.log(e);
    }
    return location;
  }
}

export class EnrollmentDetail {
  id!: string;

  displayName?: string | null;

  firstName!: string;

  lastName!: string;

  age?: number;

  mobile!: string;

  isEmergencyContact!: boolean;

  address?: EnrollmentAddress | null;

  relation?: string;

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
export class EnrollmentDetailsAdapter implements Adapter<EnrollmentDetail> {
  adapt(data: any): EnrollmentDetail {
    const guardian = new EnrollmentDetail();
    try {
      guardian.firstName = data?.firstName;
      guardian.mobile = data?.mobile;
      guardian.lastName = data?.lastName;
      guardian.displayName = data?.displayName;
      guardian.setDisplayName(data?.displayName);
      guardian.relation = data?.relation;
      guardian.id = data?.id;
      guardian.address = data?.address
        ? new EnrollmentLocationAdapter().adapt(data?.address)
        : null;
      guardian.age = data?.age;
      guardian.isEmergencyContact = data?.isEmergencyContact;
    } catch (e) {
      console.log(e);
    }
    return guardian;
  }
}

export class EnrollmentDetailsResponse {
  orderId!: string;

  medicalAllergies?: string;

  medicalHistory?: string;

  enrollmentDetails!: EnrollmentDetail[];
}
@Injectable({
  providedIn: 'root',
})
export class GuardianAndEmergencyDetailsAdapter
  implements Adapter<EnrollmentDetailsResponse>
{
  adapt(data: any): EnrollmentDetailsResponse {
    const details = new EnrollmentDetailsResponse();
    try {
      details.orderId = data?.orderId;
      details.medicalHistory = data?.medicalHistory;
      details.medicalAllergies = data?.medicalAllergies;
      details.enrollmentDetails = data?.enrollmentAnswers
        ? data?.enrollmentAnswers?.map((values: any) =>
            new EnrollmentDetailsAdapter().adapt(values),
          )
        : [];
    } catch (e) {
      console.log(e);
    }
    return details;
  }
}
