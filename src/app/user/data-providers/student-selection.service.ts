import {
  HttpClient,
  HttpErrorResponse,
  HttpResponse,
  HttpStatusCode,
} from '@angular/common/http';
import { Injectable } from '@angular/core';
import { catchError, map } from 'rxjs/operators';
import { environment } from 'src/environments/environment';
import { User, EligibleUserAdapter } from '../models/eligible-user';
import { Observable, of } from 'rxjs';
import { TranslateService } from '@ngx-translate/core';
import { UserProfileAdapter } from '../models/user-profile';

import {
  LoginResponse,
  LoginResponseAdapter,
} from 'src/app/login/models/logindetails';
import { SessionService } from 'src/app/global/services/session-service/session.service';
export interface GetEligibleUsersData {
  success: boolean;
  user?: User[];
  message?: string;
}
export interface GetUserProfileData {
  success: boolean;
  user?: User;
  message?: string;
}

export interface ChangePasswordResponse {
  success: boolean;
  passwordResponse?: LoginResponse;
  message?: string;
}
export interface MamberResponse {
  success: boolean;
  id?: string;
  message?: string;
}
export interface PostAddressResponse {
  success: boolean;
  message?: string;
}
@Injectable({
  providedIn: 'root',
})
export class StudentSelectionService {
  private apiUrl: string = environment.apiUrl;

  private clientId = environment.clientId;

  constructor(
    private readonly http: HttpClient,
    private eligibleUserAdapter: EligibleUserAdapter,
    private userProfileAdapter: UserProfileAdapter,
    private translate: TranslateService,
    private sessionService: SessionService,
  ) {}

  public getUserProfile(): Observable<GetUserProfileData> {
    const url = `${this.apiUrl}users/details`;
    return this.http.get(url, { observe: 'response' }).pipe(
      map((response: HttpResponse<any>) => {
        const status = response?.status;
        if (status === HttpStatusCode?.Ok) {
          const data = response?.body?.data;
          return {
            success: true,
            user: this.userProfileAdapter.adapt(data),
          };
        } else {
          return {
            success: false,
            message: this.translate.instant('BATCH.NO_USER_DETAILS'),
          };
        }
      }),
      catchError(() => {
        // if (environment.useMockApi) {
        //   return of({ success: true, user: userData });
        // } else {
        return of({
          success: false,
          message: this.translate.instant('GLOBAL.ERROR'),
        });
        // }
      }),
    );
  }

  public changePassword(
    oldPassword: string,
    newPassword: string,
  ): Observable<ChangePasswordResponse> {
    const password = { oldPassword: oldPassword, newPassword: newPassword };
    const url = `${this.apiUrl}auth/change-password`;
    return this.http.post(url, password, { observe: 'response' }).pipe(
      map((response: HttpResponse<any>) => {
        const status = response?.status;
        if (status === HttpStatusCode?.Ok) {
          const data = response?.body?.data;
          return {
            success: true,
            passwordResponse: new LoginResponseAdapter().adapt(data),
            message: this.translate.instant('CHANGE_PASSWORD.PASSWORD_UPDATED'),
          };
        } else {
          return { success: false };
        }
      }),
      catchError((error: HttpErrorResponse) => {
        if (environment.useMockApi) {
          return of({ success: true });
        } else {
          return of({
            success: false,
            message: error?.error?.errors[0]?.code,
          });
        }
      }),
    );
  }
}
