import {
  HttpClient,
  HttpErrorResponse,
  HttpHeaders,
  HttpParams,
  HttpResponse,
  HttpStatusCode,
} from '@angular/common/http';
import { Injectable } from '@angular/core';
import { catchError, map } from 'rxjs/operators';
import { environment } from 'src/environments/environment';
import {
  AssignLocationBindForm,
  Employee,
  EmployeeAdapter,
  UpdateEmployee,
} from '../models/employee';
import { Observable, of } from 'rxjs';
import { TranslateService } from '@ngx-translate/core';
import { LocationListResponse } from 'src/app/location/data-providers/location.service';
import { LocationAdapter } from 'src/app/location/models/location';
import {
  GenericArrayResponse,
  LookupAdapter,
  LookupData,
  StateAdapter,
} from 'src/app/global/models/global-constants';
import { states } from 'src/mock-api/states';

import { BatchData } from 'src/mock-api/batches';
import { Batch, BatchAdapter } from 'src/app/batch/models/batch.model';

export interface EmployeeResponse {
  success: boolean;
  response?: Employee[];
  message?: string;
}

export interface EmployeeDetailsResponse {
  success: boolean;
  response?: Employee;
  message?: string;
}

export interface RegisterEmployeeResponse {
  success: boolean;
  message?: string;
}

export interface StatusResponse {
  id?: string;
  success: boolean;
  message?: string;
}

export interface BatchInstructorResponse {
  success: boolean;
  details?: Batch[];
}
@Injectable({
  providedIn: 'root',
})
export class EmployeeService {
  private apiUrl = environment.apiUrl;

  constructor(
    private readonly http: HttpClient,
    private readonly translate: TranslateService,
    private readonly locationAdapter: LocationAdapter,
    private lookupAdapter: LookupAdapter,
    private stateAdapter: StateAdapter,
  ) {}

  demoData: any = [
    {
      id: '49b31b71-1230-49a7-ac57-ec6c7fbe28e9',
      employeeCode: 'EMPCXY',
      email: 'fransiscokraven3@yopmail.com',
      contactNumber: '(123)-456-7890',
      firstName: 'MrFransisco',
      lastName: 'kraven',
      displayName: null,
      dob: '1990-01-01T05:00:00.000Z',
      gender: 'male',
      role: 'tenant_instructor',
      status: 'Active',
    },
    {
      id: 'f678221f-ba52-4ba1-8a2e-b41167b209bc',
      employeeCode: 'EMPEB9',
      email: 'franklindrake@yopmail.com',
      contactNumber: '(123)-456-7890',
      firstName: 'Mrfranklin',
      lastName: 'drake',
      displayName: null,
      dob: '1990-01-01T05:00:00.000Z',
      gender: 'male',
      role: 'tenant_instructor',
      status: 'Inactive',
    },
    {
      id: 'b0445631-2e27-4caa-8ea0-36419af5e6c9',
      employeeCode: 'EMPPG3',
      email: 'fransiscokraven4@yopmail.com',
      contactNumber: '(123)-456-7890',
      firstName: 'MrFransisco',
      lastName: 'kraven',
      displayName: null,
      dob: '1990-01-01T05:00:00.000Z',
      gender: 'male',
      role: 'tenant_instructor',
      status: 'register',
    },
  ];

  public getEmployee(
    statuses: string[] = [],
    roles: string[] = [],
  ): Observable<EmployeeResponse> {
    let params = new HttpParams();
    statuses.forEach((status, index) => {
      params = params.append(`status[${index}]`, status);
    });
    roles.forEach((role, index) => {
      params = params.append(`role[${index}]`, role);
    });
    const url = `${this.apiUrl}employees`;
    return this.http.get(url, { observe: 'response', params: params }).pipe(
      map((res: HttpResponse<any>) => {
        const statusCode = res?.status;
        if (statusCode === HttpStatusCode.Ok) {
          return {
            success: true,
            response: res?.body?.data.map((data: any) =>
              new EmployeeAdapter().adapt(data),
            ),
          };
        } else {
          return {
            success: true,
            response: [],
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

  public getEmployeeDetails(id: string): Observable<EmployeeDetailsResponse> {
    const url = `${this.apiUrl}employees/${id}`;
    return this.http.get(url, { observe: 'response' }).pipe(
      map((res: HttpResponse<any>) => {
        const statusCode = res.status;
        if (statusCode === HttpStatusCode.Ok) {
          return {
            success: true,
            response: new EmployeeAdapter().adapt(res.body?.data),
          };
        } else {
          return {
            success: false,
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

  public changeStatus(id: string, status: string): Observable<StatusResponse> {
    const url = `${this.apiUrl}employees/${id}/${status}`;
    return this.http.patch(url, '', { observe: 'response' }).pipe(
      map((res: HttpResponse<any>) => {
        const statusCode = res?.status;
        if (statusCode === HttpStatusCode.Ok) {
          return res?.body?.data;
        } else {
          return { success: false };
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

  public registerEmployee(
    employee: Employee,
  ): Observable<RegisterEmployeeResponse> {
    const url = `${this.apiUrl}employees/register`;
    return this.http.post(url, employee, { observe: 'response' }).pipe(
      map((res: HttpResponse<any>) => {
        const status = res.status;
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
      catchError((error: HttpErrorResponse) => {
        return of({
          success: false,
          message: error.error.errors[0].code,
        });
      }),
    );
  }

  public UpdateEmployee(employee: UpdateEmployee, id: string): Observable<any> {
    const url = `${this.apiUrl}employees/${id}`;
    return this.http.put(url, employee, { observe: 'response' }).pipe(
      map((res: HttpResponse<any>) => {
        const status = res.status;
        if (status === HttpStatusCode.Ok) {
          return res.body.data;
        } else {
          return {
            success: false,
          };
        }
      }),
      catchError(() => {
        return of({
          success: false,
          message: this.translate.instant('GLOBAL.ERROR'),
        });
      }),
    );
  }

  public getInstructorBatches(
    instructorId: string,
  ): Observable<BatchInstructorResponse> {
    const url = `${this.apiUrl}employees/${instructorId}/disable-preview`;

    return this.http.get(url, { observe: 'response' }).pipe(
      map((res: HttpResponse<any>) => {
        const status = res?.status;
        if (status === HttpStatusCode.Ok) {
          return {
            success: true,
            details: res?.body?.data.map((data: any) =>
              new BatchAdapter().adapt(data),
            ),
          };
        } else {
          return {
            success: false,
          };
        }
      }),
      catchError(() => {
        if (environment.useMockApi) {
          return of({
            success: true,
            details: BatchData.data.map((data: any) =>
              new BatchAdapter().adapt(data),
            ),
          });
        } else {
          return of({
            success: false,
            message: this.translate.instant('GLOBAL.ERROR'),
          });
        }
      }),
    );
  }

  public EmployeeAssignLocations(
    locations: AssignLocationBindForm,
    id: string,
  ) {
    const url = `${this.apiUrl}employees/${id}`;
    return this.http.patch(url, locations, { observe: 'response' }).pipe(
      map((response: HttpResponse<any>) => {
        if (response.status === HttpStatusCode.Ok) {
          return {
            success: true,
          };
        }
        return {
          success: false,
        };
      }),
      catchError((error: HttpErrorResponse) => {
        return of({
          success: false,
          message: error.error.errors[0].code,
        });
      }),
    );
  }

  public getLocationList(): Observable<LocationListResponse> {
    const url = `${this.apiUrl}locations`;
    const headers = new HttpHeaders().set('fetch-active-location', 'true');
    return this.http.get(url, { observe: 'response', headers: headers }).pipe(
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

  public getStates(): Observable<GenericArrayResponse<LookupData>> {
    const url: string = `${this.apiUrl}lookup/states`;
    return this.http.get(url, { observe: 'response' }).pipe(
      map((response: HttpResponse<any>) => {
        const status = response?.status;
        if (status === HttpStatusCode?.Ok) {
          const data = response?.body?.data;
          return {
            success: true,
            data: data.map((e: any) => this.stateAdapter.adapt(e)),
          };
        } else {
          return { success: true, data: [] };
        }
      }),
      catchError(() => {
        if (environment.useMockApi) {
          return of({
            success: true,
            data: states.data.map((age: any) => this.lookupAdapter.adapt(age)),
          });
        } else {
          return of({
            success: false,
            message: this.translate.instant('GLOBAL.ERROR'),
          });
        }
      }),
    );
  }
}
