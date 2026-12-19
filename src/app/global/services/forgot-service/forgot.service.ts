import {
  HttpClient,
  HttpErrorResponse,
  HttpHeaders,
  HttpResponse,
  HttpStatusCode,
} from '@angular/common/http';
import { Injectable } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { Observable, of } from 'rxjs';
import { catchError, map } from 'rxjs/operators';
import { environment } from 'src/environments/environment';

export interface PasswordResponse {
  success: boolean;
  message?: string;
  token?: string;
}

@Injectable({
  providedIn: 'root',
})
export class LoginService {
  private apiUrl: string = environment.apiUrl;

  constructor(
    private readonly http: HttpClient,
    private translate: TranslateService,
  ) {}

  public resetPassword(email: string): Observable<PasswordResponse> {
    const resetData = { email: email };
    const url = `${this.apiUrl}auth/forgot-password`;
    return this.http.post(url, resetData, { observe: 'response' }).pipe(
      map((response: HttpResponse<any>) => {
        const status = response?.status;
        if (status === HttpStatusCode?.Ok) {
          const data = response?.body?.data;
          return data;
        } else {
          return { success: false };
        }
      }),
      catchError((error: HttpErrorResponse) => {
        if (environment.useMockApi) {
          return of({ success: true, message: '' });
        } else {
          return of({
            success: false,
            message: error?.error?.errors[0]?.code,
          });
        }
      }),
    );
  }

  public verificationCode(
    otp: string,
    email: string,
    token: string,
  ): Observable<PasswordResponse> {
    const otpCode = { otp: otp, email: email };
    const otpHeader = new HttpHeaders({ Authorization: `Bearer ${token}` });
    const url = `${this.apiUrl}auth/verify-otp`;
    return this.http
      .post(url, otpCode, { observe: 'response', headers: otpHeader })
      .pipe(
        map((response: HttpResponse<any>) => {
          const status = response?.status;
          if (status === HttpStatusCode?.Ok) {
            const data = response?.body?.data;
            return data;
          } else {
            return { success: false };
          }
        }),
        catchError((error: HttpErrorResponse) => {
          if (environment.useMockApi) {
            return of({ success: true, resetPassword: '' });
          } else {
            return of({
              success: false,
              message: error?.error?.errors[0]?.code,
            });
          }
        }),
      );
  }

  public addNewPassword(
    password: string,
    confirmPassword: string,
    token: string,
  ): Observable<PasswordResponse> {
    const newPassword = {
      password: confirmPassword,
    };
    const newPasswordHeader = new HttpHeaders({
      Authorization: `Bearer ${token}`,
    });
    const url = `${this.apiUrl}auth/password`;
    return this.http
      .post(url, newPassword, {
        observe: 'response',
        headers: newPasswordHeader,
      })
      .pipe(
        map((response: HttpResponse<any>) => {
          const status = response?.status;
          if (status === HttpStatusCode?.Ok) {
            const data = response?.body?.data;
            return { success: true, data: data };
          } else {
            return { success: false };
          }
        }),
        catchError((error: HttpErrorResponse) => {
          if (environment.useMockApi) {
            return of({ success: true, resetPassword: '' });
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
