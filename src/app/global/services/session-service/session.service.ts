import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { jwtDecode, JwtPayload } from 'jwt-decode';
import { Observable, Subject, of } from 'rxjs';
import { catchError, map } from 'rxjs/operators';
import { Plan } from 'src/app/batch/models/plan';
import {
  LoginResponse,
  LoginResponseAdapter,
} from 'src/app/login/models/logindetails';
import { environment } from 'src/environments/environment';

@Injectable({
  providedIn: 'root',
})
export class SessionService {
  private refreshTokenTimeout?: ReturnType<typeof setTimeout>;

  public tokenUpdate: Subject<boolean> = new Subject<boolean>();

  public locationUpdate: Subject<boolean> = new Subject<boolean>();

  constructor(private readonly http: HttpClient) {}

  private publishTokenUpdate(loggedOut = false): void {
    this.tokenUpdate.next(loggedOut);
  }

  public get accessToken(): string | undefined | null {
    return localStorage.getItem('atk');
  }

  public get refreshToken(): string | undefined | null {
    return localStorage.getItem('rtk');
  }

  public clearLocalStorage(): void {
    this.resetTokenFromLocalStorage();
    this.publishTokenUpdate(true);
  }

  public storeTokenInLocalStorage(
    jwtToken?: string,
    refreshToken?: string,
  ): void {
    if (jwtToken) localStorage.setItem('atk', jwtToken);

    if (refreshToken) localStorage.setItem('rtk', refreshToken);
    this.publishTokenUpdate();
  }

  public resetTokenFromLocalStorage(): void {
    localStorage.clear();
  }

  public get isTokenExpired(): boolean {
    const jwtToken = this.accessToken;
    if (jwtToken) {
      const decodedToken: JwtPayload = jwtDecode<JwtPayload>(jwtToken);
      if (decodedToken) {
        const expiry = decodedToken.exp;
        if (expiry) return Math.floor(new Date().getTime() / 1000) >= expiry;
      }
    }
    return true;
  }

  public refreshTokenTimer(): void {
    const jwtToken = this.accessToken;
    if (jwtToken) {
      const decodedToken: JwtPayload = jwtDecode<JwtPayload>(jwtToken);
      if (decodedToken.exp) {
        const expires = new Date(decodedToken.exp * 1000);
        const timeout = expires.getTime() - Date.now() - 60 * 1000;
        this.refreshTokenTimeout = setTimeout(async () => {
          // need to hit api for refresh token
          await this.refreshTokenRequest();
        }, timeout);
      }
    }
  }

  public refreshTokenRequest(): Observable<LoginResponse> {
    const token = this.refreshToken;
    const url = `${environment.apiUrl}/auth/refresh-token`;
    return this.http.post(url, { refreshToken: token }).pipe(
      map(
        (response) => {
          const res = new LoginResponseAdapter().adapt(response);
          // from response take both access and refresh tokens and set to localstorage.
          this.storeTokenInLocalStorage(
            res.tokens?.access?.token,
            res.tokens?.refresh?.token,
          );
          this.refreshTokenTimer();
          return res;
        },
        catchError(() => {
          return of(null);
        }),
      ),
    );
  }

  public setBatchId(id: string): void {
    if (id) {
      localStorage.setItem('batchId', id);
    }
  }

  public getBatchId(): string | undefined | null {
    return localStorage.getItem('batchId');
  }

  public setChangePasswordToken(token: string) {
    if (token) {
      localStorage.setItem('changePasswordToken', token);
    }
  }

  public getChangePasswordToken() {
    return localStorage.getItem('changePasswordToken');
  }

  public removeChangePasswordToken() {
    localStorage.removeItem('changePasswordToken');
  }

  public getLocation(): string | undefined | null {
    return localStorage.getItem('slug');
  }

  public setStudentId(id: string) {
    localStorage.setItem('studentId', id);
  }

  public setRole(role: string) {
    localStorage.setItem('role', role);
  }

  public getRole(): string | null | undefined {
    const role = localStorage.getItem('role');
    return role;
  }

  public getLocationId(): number | null | undefined {
    const locationIdString = localStorage.getItem('locationId');
    return locationIdString ? parseInt(locationIdString, 10) : null;
  }

  public setLocationId(locationId: string): void {
    localStorage.setItem('locationId', locationId);
  }

  public getLocationDisplayName(): string | null | undefined {
    return localStorage.getItem('locationDisplayName');
  }

  public setLocationDisaplayName(locationDisplayName: string): void {
    localStorage.setItem('locationDisplayName', locationDisplayName);
  }

  public getLocationUpdate(): Observable<boolean> {
    return this.locationUpdate.asObservable();
  }

  public setLocationUpdate(status: boolean): void {
    this.locationUpdate.next(status);
  }

  public removeLocationId(): void {
    localStorage.removeItem('locationId');
  }

  public getSlug(): string | null | undefined {
    return localStorage.getItem('slug');
  }

  public setSlug(slug: string): void {
    localStorage.setItem('slug', slug);
  }

  public removeSlug(): void {
    localStorage.removeItem('slug');
  }

  public postLogout(): void {
    this.clearLocalStorage();
    this.removeLocationId();
    // this.removeSlug();
  }

  public getCustomer(): string | undefined | null {
    return localStorage.getItem('customer');
  }

  public setCustomer(customer: string): void {
    localStorage.setItem('customer', customer);
  }

  public getClearCartData(): string | undefined | null {
    return localStorage.getItem('clearCartData');
  }

  public setClearCartData(clearCartData: string): void {
    localStorage.setItem('clearCartData', clearCartData);
  }

  public setEnrollData(enrollmentAnswers: string): void {
    localStorage.setItem('enrollmentAnswers', enrollmentAnswers);
  }

  public getEnrollData(): string | undefined | null {
    return localStorage.getItem('enrollmentAnswers');
  }

  public setPlan(plan: Plan): void {
    localStorage.setItem('plan', String(plan));
  }

  public getPlan(): string | undefined | null {
    return localStorage.getItem('plan');
  }

  public removeCustomer(): void {
    localStorage.removeItem('customer');
  }

  public removeBatchId(): void {
    localStorage.removeItem('batchId');
  }

  public removePlan(): void {
    localStorage.removeItem('plan');
  }

  public removeCartData(): void {
    localStorage.removeItem('customer');
    localStorage.removeItem('batchId');
    localStorage.removeItem('plan');
    localStorage.removeItem('paymentTrackId');
    localStorage.removeItem('clearCartData');
    localStorage.removeItem('enrollmentAnswers');
    localStorage.removeItem('ref');
  }

  public setPaymentTrackId(paymentTrackId: string): void {
    localStorage.setItem('paymentTrackId', paymentTrackId);
  }

  public getPaymentTrackId(): string | undefined | null {
    return localStorage.getItem('paymentTrackId');
  }

  public setPaymentRef(ref: number): void {
    localStorage.setItem('ref', String(ref));
  }

  public getPaymentRef(): string | undefined | null {
    return localStorage.getItem('ref');
  }
}
