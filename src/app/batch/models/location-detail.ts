import { Injectable } from '@angular/core';
import { Adapter } from 'src/app/global/utils/adapter';
import { Location } from 'src/app/location/models/location';

export class LocationDetail extends Location {
  latitude?: string;

  longitude?: string;
}
@Injectable({
  providedIn: 'root',
})
export class LocationDetailAdapter implements Adapter<LocationDetail> {
  adapt(data: any): LocationDetail {
    const locationDetail = new LocationDetail();
    try {
      locationDetail.id = data?.id;
      locationDetail.slug = data?.slug;
      locationDetail.status = data?.status;
      locationDetail.displayName = data?.displayName;
      locationDetail.streetName = data?.streetName;
      locationDetail.streetNumber = data?.streetNumber;
      locationDetail.city = data?.city;
      locationDetail.stateCode = data?.stateCode;
      locationDetail.state = data?.state;
      locationDetail.postalCode = data?.postalCode;
      locationDetail.countryCode = data?.countryCode;
      locationDetail.country = data?.country;
      locationDetail.locationFullName = data?.locationFullName;
      locationDetail.latitude = data?.latitude;
      locationDetail.longitude = data?.longitude;
      let locationName = '';
      if (locationDetail) {
        const propertiesToInclude: (keyof typeof locationDetail)[] = [
          'streetName',
          'streetNumber',
          'displayName',
          'state',
          'stateCode',
          'postalCode',
        ];
        locationName += propertiesToInclude
          .map((property) => locationDetail[property])
          .filter((value) => value)
          .join(', ');
        locationDetail.locationFullName = locationName;
      }
    } catch (e) {
      throw e;
    }
    return locationDetail;
  }
}
