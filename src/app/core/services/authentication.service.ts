import { catchError, map } from 'rxjs/operators';
import { HttpClient, HttpStatusCode } from '@angular/common/http';
import { Router } from '@angular/router';
import { BehaviorSubject, Observable, of } from 'rxjs';
import { Injectable } from '@angular/core';
import { environment } from 'src/environments/environment';
import {
  CompanyInfo,
  CompanyInfoAdapter,
  Profile,
  ProfileAdapter,
} from 'src/app/models/profile.model';
import { SessionService } from 'src/app/global/services/session-service/session.service';
import { User } from 'src/app/user/models/eligible-user';
import { UserProfileAdapter } from 'src/app/user/models/user-profile';

export interface SignupResponse {
  responseData?: any;
  success: boolean;
  error?: any;
}
export interface EmailResponse {
  responseData?: any;
  success: boolean;
  error?: any;
}
export interface OtpResponse {
  responseData?: any;
  success: boolean;
  error?: any;
}
export interface SetPasswordResponse {
  responseData?: any;
  success: boolean;
  error?: any;
}
export interface ForgotPasswordResponse {
  responseData?: any;
  success: boolean;
  error?: any;
}
export interface ForgotOtpPasswordResponse {
  responseData?: any;
  success: boolean;
  error?: any;
}
export interface ProfileResponse {
  responseData?: any;
  success: boolean;
}
interface UserResponse {
  success: boolean;
  user?: User;
}
interface CompanyInfoResponse {
  success: boolean;
  responseData?: any;
}

@Injectable({
  providedIn: 'root',
})
export class AuthenticationService {
  private userSubject: BehaviorSubject<User | null>;

  public user: Observable<User | null>;

  constructor(
    private router: Router,
    private http: HttpClient,
    private sessionService: SessionService,
  ) {
    this.userSubject = new BehaviorSubject<User | null>(null);
    this.user = this.userSubject.asObservable();
  }

  public get isLoggedIn(): boolean {
    return this.sessionService.accessToken !== null;
  }

  // public get userValue(): User | null {

  //     return this.userSubject.value;
  // }

  storeTokenInLocalStorage(jwtToken?: string, refreshToken?: string) {
    this.sessionService.storeTokenInLocalStorage(jwtToken, refreshToken);
  }

  resetTokenFromLocalStorage() {
    this.sessionService.resetTokenFromLocalStorage();
  }

  resetLocalStorage() {
    this.resetTokenFromLocalStorage();
  }

  checkEmail(email: string): Promise<EmailResponse> {
    return this.http
      .post(`${environment.apiUrl}/auth/check-email`, { email })
      .pipe(
        map((response: any) => {
          if (response) {
            return { responseData: response.data, success: true };
          } else {
            return { error: response.data, success: false };
          }
        }),
      )
      .toPromise();
  }

  login(email: string, password: string): Promise<User> {
    return this.http
      .post<any>(`${environment.apiUrl}admin/auth/login`, {
        email: email,
        password: password,
      })
      .pipe(
        map((UserResponse) => {
          let adapter = new UserProfileAdapter();
          let user = adapter.adapt(UserResponse);

          this.userSubject.next(user);

          this.sessionService.refreshTokenTimer();
          return user;
        }),
      )
      .toPromise();
  }

  otpSubmit(email: string, otp: number): Promise<ForgotOtpPasswordResponse> {
    return this.http
      .post(`${environment.apiUrl}/auth/verify-otp`, { email, otp })
      .pipe(
        map((response: any) => {
          if (response.data.valid) {
            return { responseData: response.data, success: true };
          }
          return {
            error: response.data,
            success: false,
          };
        }),
      )
      .toPromise();
  }

  validateCurrentPassword(password: string): Promise<SignupResponse> {
    return this.http
      .post<any>(`${environment.apiUrl}/auth/verify-password`, { password })
      .pipe(
        map((UserResponse) => {
          if (UserResponse && UserResponse.data.valid) {
            return { responseData: UserResponse.data, success: true };
          } else {
            return {
              responseData: UserResponse.data,
              success: false,
              error: { errors: { message: 'CURRENT_PASSWORD_INVALID' } },
            };
          }
        }),
      )
      .toPromise();
  }

  //get login user details
  getUserDetails(): Promise<UserResponse> {
    return this.http
      .get(`${environment.apiUrl}users/details`)
      .pipe(
        map((res: any) => {
          if (res) {
            let adapter = new UserProfileAdapter();

            return { success: true, user: adapter.adapt(res.data) };
          } else {
            return { success: false };
          }
        }),
        catchError((err) => {
          //TODO: need to implement
          if (err.status == HttpStatusCode.BadRequest) {
            return of({ success: false });
          } else {
            return of({ success: false });
          }
        }),
      )
      .toPromise();
  }

  getProfile(): Promise<ProfileResponse> {
    return this.http
      .get<any>(`${environment.apiUrl}users/me`)
      .pipe(
        map((response) => {
          if (response && response.data) {
            let profileAdapter = new ProfileAdapter();
            const profile: Profile = profileAdapter.adapt(response.data);
            return { responseData: profile, success: true };
          } else {
            return {
              responseData: response.data,
              success: false,
            };
          }
        }),
      )
      .toPromise();
  }

  getCompanyInfo(): Promise<CompanyInfoResponse> {
    return this.http
      .get<any>(`${environment.apiUrl}/companyInfo`)
      .pipe(
        map((response) => {
          if (response && response.data) {
            let companyInfoAdapter = new CompanyInfoAdapter();
            const comapnyInfo: CompanyInfo = companyInfoAdapter.adapt(
              response.data,
            );
            return { responseData: comapnyInfo, success: true };
          } else {
            return {
              responseData: response.data,
              success: false,
            };
          }
        }),
      )
      .toPromise();
  }

  logout(refreshToken: string) {
    try {
      let urlRef = `${environment.apiUrl}/auth/logout`;
      this.http
        .post(urlRef, { refreshToken: refreshToken })
        .pipe(map(() => {}))
        .toPromise();
    } catch (e) {}

    this.resetLocalStorage();
    // this.http.post<any>(`${environment.apiUrl}/token/revoke`, {}).subscribe();
    this.stopRefreshTokenTimer();
    this.userSubject.next(null);
    this.router.navigate(['/login']);
  }

  raiseRefreshTokenRequest(): Promise<User> {
    // console.log('Token refresh started');

    const rToken: string | null | undefined = this.sessionService.refreshToken;
    if (!rToken) {
      // console.log('Unable to fetch refreshToken');
      of(null);
    }

    return this.http
      .post<any>(`${environment.apiUrl}/auth/refresh-token`, {
        refreshToken: rToken,
      })
      .pipe(
        map(
          (UserResponse) => {
            let adapter = new UserProfileAdapter();
            let user = adapter.adapt(UserResponse);
            this.userSubject.next(user);

            // this.storeTokenInLocalStorage(user.jwtToken, user.refreshToken);
            this.sessionService.refreshTokenTimer();
            return user;
          },
          catchError(() => {
            let refreshToken = this.sessionService.refreshToken;
            if (refreshToken) this.logout(refreshToken);

            return of(null);
          }),
        ),
      )
      .toPromise();
  }

  // helper methods

  private refreshTokenTimeout?: ReturnType<typeof setTimeout>;

  private stopRefreshTokenTimer() {
    if (this.refreshTokenTimeout) clearTimeout(this.refreshTokenTimeout);
  }
}
