import { Injectable } from '@angular/core';
import { Adapter } from 'src/app/global/utils/adapter';

export class AddressList {
  streetName?: string;

  suite?: string;

  city?: string;

  stateCode?: string;

  postalCode?: string;
}

export class Employee {
  id!: string;

  employeeCode!: string;

  title?: string;

  email!: string;

  contactNumber?: string;

  firstName!: string;

  lastName!: string;

  displayName?: string;

  dob?: Date;

  gender!: string;

  role!: string;

  status?: string;

  password?: string;

  mobile?: string;

  canAccessPortal?: boolean;

  employmentId?: string;

  doj?: Date;

  createdAt?: Date;

  lastModifiedBy?: Date;

  lastModifiedAt?: Date;

  employeeLocations?: EmployeeLocation[];

  address?: AddressList;

  fullAddress?: Address;

  location?: string;

  dateOfJoin?: Date;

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

  static bindData(data: any, password: string): Employee {
    const employee = new Employee();
    employee.title = data?.title;
    employee.email = data?.email;
    employee.mobile = data?.contactNumber;
    employee.firstName = data?.firstName;
    employee.lastName = data?.lastName;
    employee.displayName = data?.displayName;
    employee.dob = data?.dob;
    employee.gender = data?.gender;
    employee.role = data?.role;
    employee.password = password;
    employee.canAccessPortal = false;
    employee.dateOfJoin = data?.dateOfJoin;
    employee.address = {
      streetName: data?.address1,
      suite: data?.address2,
      city: data?.city,
      stateCode: data?.state,
      postalCode: data?.postalCode,
    };
    return employee;
  }
}

export class Address {
  id!: number;

  streetNumber!: string;

  suite?: string;

  streetName!: string;

  city?: string;

  stateCode!: string;

  postalCode!: string;

  countryCode?: string;

  latitude?: number;

  longitude?: number;

  landmark?: string;

  lastModifiedBy?: string;

  lastModifiedAt?: Date;

  locationFullName?: string;
}

export class AddressAdapter implements Adapter<Address> {
  adapt(data: any): Address {
    const address = new Address();
    try {
      address.id = data?.id;
      address.streetName = data?.street_name;
      address.streetNumber = data?.street_number ?? '';
      address.suite = data?.suite;
      address.stateCode = data?.state_code;
      address.city = data?.city;
      address.postalCode = data?.postal_code;
      address.countryCode = data?.country_code;
      let locationName = '';
      if (address) {
        const propertiesToInclude: (keyof typeof address)[] = [
          'streetNumber',
          'streetName',
          'suite',
          'city',
          'postalCode',
        ];
        locationName += propertiesToInclude
          .map((property) => address[property])
          .filter((value) => value)
          .join(', ');
        address.locationFullName = locationName;
      }
    } catch (e) {
      console.log(e);
      throw e;
    }

    return address;
  }
}

export class EmployeeLocation {
  id!: number;

  displayName!: string;

  streetNumber!: number | null;

  streetName!: string;

  city!: string;

  stateCode!: string;

  state!: string;

  slug?: string;

  postalCode!: string;

  countryCode?: string;

  country?: string;

  latitude?: string;

  longitude?: string;

  status?: string;
}

export class EmployeeLocationAdapter implements Adapter<EmployeeLocation> {
  adapt(data: any): EmployeeLocation {
    const location = new EmployeeLocation();

    try {
      location.id = data?.id;
      location.displayName = data?.displayName;
      location.streetNumber = data?.streetNumber;
      location.streetName = data?.streetName;
      location.city = data?.city;
      location.stateCode = data?.stateCode;
      location.state = data?.state;
      location.slug = data?.slug;
      location.postalCode = data?.postalCode;
      location.countryCode = data?.countryCode;
      location.country = data?.country;
      location.latitude = data?.latitude;
      location.latitude = data?.longitude;
      location.status = data?.status;
    } catch (e) {
      console.log(e);
      throw e;
    }

    return location;
  }
}

@Injectable({
  providedIn: 'root',
})
export class EmployeeAdapter implements Adapter<Employee> {
  adapt(data: any): Employee {
    const employee = new Employee();
    try {
      employee.id = data?.id;
      employee.employeeCode = data?.employeeCode ?? '-';
      employee.email = data?.email;
      employee.title = data?.title;
      employee.contactNumber = data?.contactNumber;
      employee.firstName = data?.firstName;
      employee.lastName = data?.lastName;
      employee.displayName = data?.displayName;
      if (!employee?.address) employee.setDisplayName();
      employee.dob = new Date(data?.dob);
      employee.gender = data?.gender;
      employee.role = data?.role;
      employee.lastModifiedAt = data?.lastModifiedAt;
      employee.lastModifiedBy = data?.lastModifiedBy;
      employee.createdAt = data?.createdAt;
      employee.doj = new Date(data?.doj);
      employee.employmentId = data?.employmentId;
      employee.status = data?.status;
      employee.location = data?.location;
      employee.fullAddress = data?.address
        ? new AddressAdapter().adapt(data?.address)
        : new Address();
      employee.employeeLocations = data?.employeeLocations
        ? data?.employeeLocations.map((locations: EmployeeLocation) =>
            new EmployeeLocationAdapter().adapt(locations),
          )
        : new EmployeeLocation();
    } catch (e) {
      console.log(e);
      throw e;
    }
    return employee;
  }
}

export class EmployeeData {
  employeeId!: string;

  formStatus!: string;
}

export class UpdateEmployee {
  title?: string;

  mobile?: string;

  firstName!: string;

  lastName!: string;

  displayName?: string;

  email?: string;

  dateOfJoin?: string;

  dob?: Date;

  gender!: string;

  role!: string;

  status?: string;

  address?: AddressList;

  static bindData(data: any): UpdateEmployee {
    const updateEmployee = new UpdateEmployee();
    updateEmployee.title = data?.title;
    updateEmployee.mobile = data?.contactNumber;
    updateEmployee.firstName = data?.firstName;
    updateEmployee.lastName = data?.lastName;
    updateEmployee.email = data?.email;
    updateEmployee.displayName = data?.displayName;
    updateEmployee.dob = data?.dob;
    updateEmployee.dateOfJoin = data?.dateOfJoin;
    updateEmployee.gender = data?.gender;
    updateEmployee.role = data?.role;
    updateEmployee.address = {
      streetName: data?.address1,
      suite: data?.address2,
      city: data?.city,
      stateCode: data?.state,
      postalCode: data?.postalCode,
    };
    return updateEmployee;
  }
}
export class Batch {
  id?: number;

  batchCode?: string;

  displayName!: string;

  title?: string;

  batchTitle!: string;

  instructorId!: string;

  from?: Date;

  to?: Date;

  status!: string;

  termCode!: string;
}
@Injectable({
  providedIn: 'root',
})
export class BatchInstructorAdapter implements Adapter<Batch> {
  adapt(data: any): Batch {
    const batch = new Batch();
    try {
      batch.id = data?.id;
      batch.batchCode = data?.batchCode ?? '-';
      batch.batchTitle = data?.title ?? '-';
      batch.instructorId = data?.userDetails?.id;
      batch.displayName =
        data?.userDetails?.displayName ??
        `${data?.userDetails?.firstName}${data?.userDetails?.lastName}`;
      batch.status = data?.status;
      batch.from = data?.from;
      batch.to = data?.to;
      batch.termCode = data?.term?.code;
    } catch (e) {
      console.log(e);
      throw e;
    }
    return batch;
  }
}

export class AssignLocationBindForm {
  locations!: number[];

  static BindForm(locations: number[]): AssignLocationBindForm {
    const location = new AssignLocationBindForm();

    location.locations = locations;

    return location;
  }
}
