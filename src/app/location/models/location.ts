import { Injectable } from '@angular/core';
import { Adapter } from '../../global/utils/adapter';

export class Location {
  id!: number;

  slug?: string;

  status?: string;

  displayName!: string;

  streetName!: string;

  streetNumber!: number;

  city!: string;

  stateCode?: string;

  state!: string;

  postalCode!: string;

  countryCode!: string;

  country!: string;

  locationFullName!: string;

  private selected: boolean = false;

  public get isSelected(): boolean {
    return this.selected;
  }

  public setIsSelected(status: boolean) {
    this.selected = status;
  }
}

@Injectable({
  providedIn: 'root',
})
export class LocationAdapter implements Adapter<Location> {
  adapt(data: any) {
    const location = new Location();
    try {
      location.id = data?.id;
      location.streetName = data?.streetName;
      location.streetNumber = data?.streetNumber;
      location.slug = data?.slug;
      location.displayName = data?.displayName;
      location.city = data.city;
      location.state = data?.state;
      location.stateCode = data.stateCode;
      location.postalCode = data?.postalCode;
      location.countryCode = data?.countryCode;
      location.country = data?.country;
      location.status = data?.status;

      let locationName = '';
      if (location) {
        const propertiesToInclude: (keyof typeof location)[] = [
          'streetName',
          'streetNumber',
          'displayName',
          'state',
          'stateCode',
          'postalCode',
        ];
        locationName += propertiesToInclude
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
