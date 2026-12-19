import {
  HttpClient,
  HttpErrorResponse,
  HttpResponse,
  HttpStatusCode,
} from '@angular/common/http';
import { Injectable } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { Observable, of } from 'rxjs';
import { catchError, map } from 'rxjs/operators';
import { environment } from 'src/environments/environment';
import { Location, LocationAdapter } from '../models/location';
export interface CreateLocationResponse {
  success: boolean;
  message?: string;
}
export interface LocationListResponse {
  success: boolean;
  locations?: Location[];
  message?: string;
}
@Injectable({
  providedIn: 'root',
})
export class LocationService {
  public apiUrl: string = '';

  constructor(
    private readonly http: HttpClient,
    private readonly translate: TranslateService,
    private readonly locationAdapter: LocationAdapter,
  ) {
    if (environment.hasOwnProperty('apiUrl')) {
      this.apiUrl = environment.apiUrl;
    }
  }

  public createLocation(
    postBody: Location,
  ): Observable<CreateLocationResponse> {
    let url = this.apiUrl + 'locations';
    return this.http.post(url, postBody, { observe: 'response' }).pipe(
      map((response: HttpResponse<any>) => {
        if (response.status === HttpStatusCode.Ok) {
          return { success: true };
        } else {
          return { success: false };
        }
      }),
      catchError((res: HttpErrorResponse) => {
        return of({
          success: false,
          message: res.error,
        });
      }),
    );
  }

  public editLocation(
    postBody: Location,
    locationId: number,
  ): Observable<CreateLocationResponse> {
    let url = this.apiUrl + 'locations/' + locationId;
    return this.http.put(url, postBody, { observe: 'response' }).pipe(
      map((response: HttpResponse<any>) => {
        if (response.status === HttpStatusCode.Ok) {
          return { success: true };
        } else {
          return { success: false };
        }
      }),
      catchError((res: HttpErrorResponse) => {
        return of({
          success: false,
          message: res.error,
        });
      }),
    );
  }

  public getLocationList(): Observable<LocationListResponse> {
    let url = `${this.apiUrl}locations`;
    return this.http.get(url, { observe: 'response' }).pipe(
      map((response: HttpResponse<any>) => {
        const status = response.status;
        if (status === HttpStatusCode.Ok) {
          const data = response.body.data;
          return {
            success: true,
            locations: data.map((locations: any) =>
              this.locationAdapter.adapt(locations),
            ),
          };
        } else {
          return { success: false };
        }
      }),
      catchError((res: HttpErrorResponse) => {
        return of({
          success: false,
          message: res.error,
        });
      }),
    );
  }

  public updateLastUsedLocation(
    locationId: number,
  ): Observable<LocationListResponse> {
    const body = { updateLocation: locationId };
    let url = this.apiUrl + 'locations/update-location';
    return this.http.patch(url, body, { observe: 'response' }).pipe(
      map((response: HttpResponse<any>) => {
        if (response.status === HttpStatusCode.Ok) {
          return { success: true };
        } else {
          return { success: false };
        }
      }),
      catchError((res: HttpErrorResponse) => {
        return of({
          success: false,
          message: res.error,
        });
      }),
    );
  }
}
