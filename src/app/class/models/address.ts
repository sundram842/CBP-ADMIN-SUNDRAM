import { Injectable } from '@angular/core';
import { Adapter } from 'src/app/global/utils/adapter';

export class Address {
  id!: number;

  streetName?: string;

  streetNumber?: number;

  suite?: string;

  city!: string;

  postalCode?: string;

  landmark?: string;

  state?: string;

  country?: string;
}
@Injectable({
  providedIn: 'root',
})
export class AddressAdapter implements Adapter<Address> {
  adapt(data: any): Address {
    const address = new Address();
    try {
      address.id = data?.id;
      address.city = data?.city;
      address.streetName = data?.street_name;
      address.country = data?.country_code;
      address.postalCode = data?.postal_code;
      address.streetNumber = data?.street_number;
      address.suite = data?.suite;
      address.landmark = data?.landmark;
      address.state = data?.state_code;
    } catch (e) {
      console.log(e);
    }
    return address;
  }
}
