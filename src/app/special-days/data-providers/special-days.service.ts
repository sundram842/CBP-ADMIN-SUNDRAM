import { Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';
import {
  SpecialDay,
  SpecialDayAdapter,
  UpdateSpecialDay,
} from '../models/special-day.model';
import { environment } from 'src/environments/environment';
import {
  HttpClient,
  HttpErrorResponse,
  HttpResponse,
  HttpStatusCode,
} from '@angular/common/http';
import { catchError, map } from 'rxjs/operators';
import {
  ConflictClass,
  ConflictClassAdapter,
} from '../models/conflicts-classes';

export interface SpecialDaysResponse {
  success: boolean;
  specialDays?: SpecialDay[];
}
export interface SpecialDayResponse {
  success: boolean;
  specialDay?: SpecialDay;
}

export interface CreateSpecialDayResponse {
  success: boolean;
  response?: any;
}

export interface ConflictResponse {
  success: boolean;
  responseData?: ConflictClass[];
  message?: string;
}
@Injectable({
  providedIn: 'root',
})
export class SpecialDayService {
  public apiUrl: string = environment.apiUrl;

  constructor(
    private readonly http: HttpClient,
    private readonly specialDayAdapter: SpecialDayAdapter,
    private readonly conflictClass: ConflictClassAdapter,
  ) {
    if (environment.hasOwnProperty('apiUrl')) {
      this.apiUrl = environment.apiUrl;
    }
  }

  public getSpecialDays(): Observable<SpecialDaysResponse> {
    const url = `${this.apiUrl}special-days`;
    return this.http.get(url, { observe: 'response' }).pipe(
      map((response: HttpResponse<any>) => {
        const status = response.status;
        if (status === HttpStatusCode.Ok) {
          const data = response.body.data;
          return {
            success: true,
            specialDays: data.map((specialDay: SpecialDay) =>
              this.specialDayAdapter.adapt(specialDay),
            ),
          };
        } else {
          return { success: false };
        }
      }),
      catchError(() => {
        return of({ success: false });
      }),
    );
  }

  public changeStatus(id: string, status: string) {
    const url = `${this.apiUrl}special-days/${id}/${status}`;
    return this.http.patch(url, '').pipe(
      map((res) => {
        console.log(res);
      }),
    );
  }

  public createSpecialDay(
    data: SpecialDay,
  ): Observable<CreateSpecialDayResponse> {
    const url = `${this.apiUrl}special-days/`;
    return this.http.post(url, data, { observe: 'response' }).pipe(
      map((response: HttpResponse<any>) => {
        const status = response.status;
        if (status === HttpStatusCode.Created) {
          return {
            success: true,
          };
        } else {
          return {
            success: false,
          };
        }
      }),
      catchError((errorResponse: HttpErrorResponse) => {
        return of({
          success: false,
          error: errorResponse.error,
        });
      }),
    );
  }

  public getSpecialDay(id: string): Observable<SpecialDayResponse> {
    const url = `${this.apiUrl}special-days/${id}`;
    return this.http.get(url, { observe: 'response' }).pipe(
      map((response: HttpResponse<any>) => {
        const status = response.status;
        if (status === HttpStatusCode.Ok) {
          const data = response.body.data;
          return {
            success: true,
            specialDay: this.specialDayAdapter.adapt(data),
          };
        } else {
          return {
            success: false,
          };
        }
      }),
      catchError(() => {
        return of({ success: false });
      }),
    );
  }

  public updateSpecialDay(
    id: string,
    data: UpdateSpecialDay,
  ): Observable<SpecialDayResponse> {
    const url = `${this.apiUrl}special-days/${id}`;
    return this.http.patch(url, data, { observe: 'response' }).pipe(
      map((response: HttpResponse<any>) => {
        const status = response.status;
        if (status === HttpStatusCode.Ok) {
          return {
            success: true,
          };
        } else {
          return {
            success: false,
          };
        }
      }),
      catchError(() => {
        return of({
          success: false,
        });
      }),
    );
  }

  public getConflictsClasses(postBody: any): Observable<ConflictResponse> {
    const url = `${this.apiUrl}special-days/conflict-classes`;
    return this.http.post(url, postBody, { observe: 'response' }).pipe(
      map((response: HttpResponse<any>) => {
        const status = response.status;
        if (status === HttpStatusCode.Ok) {
          const data = response.body.data;
          return {
            success: true,
            responseData: data.map((classes: any) =>
              this.conflictClass.adapt(classes),
            ),
          };
        } else {
          return {
            success: false,
            responseData: [],
          };
        }
      }),
      catchError((error: HttpErrorResponse) => {
        return of({
          success: false,
          message: error.error.errors[0].code,
        });
      }),
    );
  }

  public getConflictsBatches(postBody: any): Observable<ConflictResponse> {
    const url = `${this.apiUrl}special-days/conflict-batches`;
    return this.http.post(url, postBody, { observe: 'response' }).pipe(
      map((response: HttpResponse<any>) => {
        const status = response.status;
        if (status === HttpStatusCode.Ok) {
          const data = response.body.data;
          return {
            success: true,
            responseData: data.map((classes: any) =>
              this.conflictClass.adapt(classes),
            ),
          };
        } else {
          return {
            success: false,
            responseData: [],
          };
        }
      }),
      catchError((error: HttpErrorResponse) => {
        return of({
          success: false,
          message: error.error.errors[0].code,
        });
      }),
    );
  }
}
