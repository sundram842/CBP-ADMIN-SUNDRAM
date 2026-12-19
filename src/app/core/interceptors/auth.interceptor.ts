import { Injectable } from '@angular/core';
import {
  HttpRequest,
  HttpHandler,
  HttpEvent,
  HttpInterceptor,
} from '@angular/common/http';
import { Observable, from } from 'rxjs';
import { switchMap } from 'rxjs/operators';
import { environment } from 'src/environments/environment';
import { SessionService } from 'src/app/global/services/session-service/session.service';

@Injectable()
export class AuthInterceptor implements HttpInterceptor {
  private verifyEmailToken?: string;

  constructor(private readonly sessionService: SessionService) {}

  intercept(
    request: HttpRequest<unknown>,
    next: HttpHandler,
  ): Observable<HttpEvent<unknown>> {
    //TODO: Need to add access token to http req based on user login
    if (environment.clientId) {
      request = request.clone({
        setHeaders: {
          'client-id': environment.clientId,
        },
      });
    }
    const locationId = this.sessionService.getLocationId();
    if (locationId) {
      request = request.clone({
        setHeaders: {
          'location-id': locationId.toString(),
        },
      });
    }

    if (environment.platform) {
      request = request.clone({
        setHeaders: {
          platform: environment.platform,
        },
      });
    }
    const token = this.sessionService.accessToken;

    if (token) {
      const isExpired = this.sessionService.isTokenExpired;
      if (isExpired) {
        return from(this.sessionService.refreshTokenRequest()).pipe(
          switchMap(() => {
            request = request.clone({
              setHeaders: {
                'Access-Control-Allow-Credentials': '*',
                'Access-Control-Allow-Origin': '*',
                Authorization: `Bearer` + this.sessionService.accessToken,
              },
            });
            return next.handle(request);
          }),
        );
      } else {
        if (!request.headers.has('Authorization'))
          request = request.clone({
            setHeaders: {
              'Access-Control-Allow-Credentials': '*',
              'Access-Control-Allow-Origin': '*',
              Authorization: `Bearer ` + this.sessionService.accessToken,
            },
          });
      }
    } else {
      request = request.clone({
        setHeaders: {
          'Access-Control-Allow-Credentials': '*',
          'Access-Control-Allow-Origin': '*',
        },
      });
    }
    return next.handle(request);
  }
}
