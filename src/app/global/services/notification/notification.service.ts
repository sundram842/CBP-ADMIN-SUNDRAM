import {
  HttpClient,
  HttpParams,
  HttpResponse,
  HttpStatusCode,
} from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable, Subject, interval, of } from 'rxjs';
import { environment } from 'src/environments/environment';
import { Notification, NotificationAdapter } from '../../models/notification';
import { TranslateService } from '@ngx-translate/core';
import { catchError, map, take, tap } from 'rxjs/operators';

export interface NoficationCountResponse {
  success: boolean;
  count?: number;
}

export interface NoficationsResponse {
  success: boolean;
  notifications?: Notification[];
  message?: string;
}

@Injectable({
  providedIn: 'root',
})
export class NotificationService {
  private apiUrl: string = environment.apiUrl;

  public notificationCountSub = new Subject<number>();

  constructor(
    private http: HttpClient,
    private translate: TranslateService,
  ) {}

  getNotificationCount(): Observable<NoficationCountResponse> {
    const url = `${this.apiUrl}notifications/count`;
    return this.http.get(url, { observe: 'response' }).pipe(
      map((response: HttpResponse<any>) => {
        const status = response.status;
        if (status === HttpStatusCode.Ok) {
          const data = response.body.data;
          return { success: true, count: data.count };
        } else {
          return { success: false };
        }
      }),
      catchError(() => {
        return of({ success: false });
      }),
    );
  }

  subscribeNotificationCount(): void {
    this.getNotificationCount()
      .pipe(take(1))
      .subscribe((response) => {
        if (response.success && response.count) {
          this.setNotificationCount(response.count);
        }
      });
  }

  subscribeNotificationCountPeriodically(): Observable<any> {
    return interval(environment.notificationCountTimeLimit).pipe(
      tap(() => this.subscribeNotificationCount()),
    );
  }

  setNotificationCount(count: number): void {
    this.notificationCountSub.next(count);
  }

  notificationCount(): Observable<number> {
    return this.notificationCountSub.asObservable();
  }

  getNotificationList(limit: string): Observable<NoficationsResponse> {
    const url = `${this.apiUrl}notifications`;
    const params = new HttpParams()
      .append('offset', '0')
      .append('limit', limit);
    return this.http.get(url, { params, observe: 'response' }).pipe(
      map((response: HttpResponse<any>) => {
        const status = response.status;
        if (status === HttpStatusCode.Ok) {
          const data = response.body.data;
          return {
            success: true,
            notifications: data.map((notification: any) =>
              new NotificationAdapter().adapt(notification),
            ),
          };
        } else {
          return { success: false };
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
}
