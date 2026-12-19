import { Injectable } from '@angular/core';
import { environment } from '../../../environments/environment';
import { of } from 'rxjs';
import { map } from 'rxjs/operators';
import { HttpClient } from '@angular/common/http';
import { StatusCodes } from 'http-status-codes';
import { catchError } from 'rxjs/operators';

export interface PasswordResponse {
  responseData?: any;
  success: boolean;
  error?: any;
}

@Injectable({
  providedIn: 'root',
})
export class PasswordService {
  public apiUrl: string = '';

  constructor(private http: HttpClient) {
    if (environment.hasOwnProperty('apiUrl')) this.apiUrl = environment.apiUrl;
  }

  forgotPassword(email: string): Promise<PasswordResponse> {
    let apiUrl = `${environment.apiUrl}/auth/forgot-password`;
    return this.http
      .post(
        apiUrl,
        { email },
        {
          responseType: 'text',
          observe: 'response',
        },
      )
      .pipe(
        map((response) => {
          let responseStatus = response.status;
          let responseData: any = response.body;

          if (
            responseStatus == StatusCodes.OK ||
            responseStatus == StatusCodes.CREATED
          ) {
            if (responseData != null) {
              return { responseData: responseData, success: true };
            } else {
              return { success: false };
            }
          } else {
            return { success: false };
          }
        }),
        catchError((err) => {
          const responseObject: PasswordResponse = {
            success: false,
            error: err,
          };

          return of(responseObject);
        }),
      )
      .toPromise();
  }

  // resetPassword(password: string, resetToken: string): Promise<PasswordResponse> {
  setPassword(
    email: string,
    password: string,
    otp: string,
  ): Promise<PasswordResponse> {
    let apiUrl = `${environment.apiUrl}users/set-password`;

    return this.http
      .put(
        apiUrl,
        { email, password, otp },
        {
          responseType: 'text',
          observe: 'response',
        },
      )
      .pipe(
        map((response) => {
          let responseStatus = response.status;
          let responseData: any = response.body;

          if (
            responseStatus == StatusCodes.OK ||
            responseStatus == StatusCodes.CREATED
          ) {
            if (responseData != null) {
              return { responseData: responseData, success: true };
            } else {
              return { success: false };
            }
          } else {
            return { success: false };
          }
        }),
        catchError((err) => {
          const responseObject: PasswordResponse = {
            success: false,
            error: err,
          };

          return of(responseObject);
        }),
      )
      .toPromise();
  }

  // changePassword(currentPassword: string, userId: string, newPassword: string): Promise<PasswordResponse> {
  changePassword(
    currentPassword: string,
    password: string,
  ): Promise<PasswordResponse> {
    // let apiUrl = this.apiUrl + "users/" + userId + "/update-password";
    let urlRef = `${environment.apiUrl}users/change-password`;
    return this.http
      .put(
        urlRef,
        // { currentPassword: currentPassword, newPassword: newPassword },
        { currentPassword: currentPassword, password: password },

        {
          observe: 'response',
        },
      )
      .pipe(
        map((response) => {
          let responseStatus = response.status;
          let responseData: any = response.body;

          if (
            responseStatus == StatusCodes.OK ||
            responseStatus == StatusCodes.CREATED
          ) {
            if (responseData != null) {
              return { responseData: responseData, success: true };
            } else {
              return { success: false };
            }
          } else {
            return { success: false };
          }
        }),
        catchError((err) => {
          const responseObject: PasswordResponse = {
            success: false,
            error: err,
          };

          return of(responseObject);
        }),
      )
      .toPromise();
  }
}
