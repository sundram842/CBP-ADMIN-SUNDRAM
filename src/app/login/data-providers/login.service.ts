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
import {
  LoginResponse,
  LoginResponseAdapter,
  RegisterResponse,
  RegisterResponseAdapter,
  UserForm,
} from '../models/logindetails';

export interface PostEmailResponse {
  success: boolean;
  message?: string;
}
export interface PostLoginResponse {
  success: boolean;
  data?: LoginResponse;
  message?: string;
}

export interface PostRegisterResponse {
  success: boolean;
  data?: RegisterResponse;
  //userId?: string;
  message?: string;
}
export interface PostOnboardingResponse {
  success: boolean;
  message?: string;
}

@Injectable({
  providedIn: 'root',
})
export class LoginService {
  private apiUrl: string = environment.apiUrl;

  private mockApiUrl: string = environment.mockApiUrl;

  constructor(
    private readonly http: HttpClient,
    private readonly translate: TranslateService,
    private readonly registerResponseAdapter: RegisterResponseAdapter,
    private readonly loginResponseAdapter: LoginResponseAdapter,
  ) {}

  public checkEmail(postBody: UserForm): Observable<PostEmailResponse> {
    const urlRef = `${this.apiUrl}auth/check-email`;
    return this.http.post(urlRef, postBody, { observe: 'response' }).pipe(
      map((response: HttpResponse<any>) => {
        if (response.status === HttpStatusCode.Ok) {
          return response.body.data;
        } else {
          return response.body?.data ?? { success: false };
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

  public loginUser(postBody: UserForm): Observable<PostLoginResponse> {
    const urlRef = `${this.apiUrl}auth/login`;
    return this.http.post(urlRef, postBody, { observe: 'response' }).pipe(
      map((response: HttpResponse<any>) => {
        if (response.status === HttpStatusCode.Ok) {
          return {
            success: true,
            data: this.loginResponseAdapter.adapt(response.body.data),
          };
        } else {
          return { success: false };
        }
      }),
      catchError((error: HttpErrorResponse) => {
        return of({
          success: false,
          message: error?.error?.errors[0]?.code,
        });
      }),
    );
  }
}
