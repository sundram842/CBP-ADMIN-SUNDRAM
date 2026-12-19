import { Injectable } from '@angular/core';
import {
  HttpRequest,
  HttpHandler,
  HttpEvent,
  HttpInterceptor,
  HttpErrorResponse,
  HttpStatusCode,
} from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { retry, catchError } from 'rxjs/operators';
import { Router } from '@angular/router';
import { SessionService } from 'src/app/global/services/session-service/session.service';

@Injectable()
export class ServerErrorInterceptor implements HttpInterceptor {
  constructor(
    private readonly router: Router,
    private readonly sessionService: SessionService,
  ) {}

  intercept(
    request: HttpRequest<unknown>,
    next: HttpHandler,
  ): Observable<HttpEvent<unknown>> {
    return next.handle(request).pipe(
      retry(0),
      catchError((error: HttpErrorResponse) => {
        if (error.status === HttpStatusCode.Unauthorized) {
          //  TODO: Need to add logic for unauthorized error (eg: Redirect to LOGIN)
          this.sessionService.clearLocalStorage();
          this.router.navigate(['login']);
          return throwError(error);
        } else if (error.status === HttpStatusCode.Forbidden) {
          //  TODO: Need to add logic for forbidden error (eg: Redirect to NOT FOUND page)
          return throwError(error);
        } else {
          //  TODO: Need to add logic for generic error
          return throwError(error);
        }
      }),
    );
  }
}
