import {
  HttpClient,
  HttpErrorResponse,
  HttpResponse,
  HttpStatusCode,
} from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable, of, Subject } from 'rxjs';
import { catchError, map } from 'rxjs/operators';
import {
  Permission,
  PermissionAdapter,
} from 'src/app/global/models/permission';
import { environment } from 'src/environments/environment';

export interface PermissionResponse {
  responseData?: Permission;
  success: boolean;
  message?: string;
}

@Injectable({
  providedIn: 'root',
})
export class CommonService {
  subject = new Subject<any>();

  private apiUrl = environment.apiUrl;

  constructor(
    private readonly http: HttpClient,
    private readonly permissionAdapter: PermissionAdapter,
  ) {}

  updateHeader(message: any) {
    this.subject.next(message);
  }

  getHeader(): Observable<any> {
    return this.subject.asObservable();
  }

  public getPermissions(): Observable<PermissionResponse> {
    let url = `${this.apiUrl}permissions`;
    return this.http.get(url, { observe: 'response' }).pipe(
      map((response: HttpResponse<any>) => {
        if (response.status === HttpStatusCode.Ok) {
          return {
            success: true,
            responseData: this.permissionAdapter.adapt(response?.body?.data),
          };
        } else {
          return { success: true };
        }
      }),
      catchError((errorResponse: HttpErrorResponse) => {
        return of({
          success: false,
          message: errorResponse.error,
        });
      }),
    );
  }
}
