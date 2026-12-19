import {
  HttpClient,
  HttpErrorResponse,
  HttpParams,
  HttpResponse,
  HttpStatusCode,
} from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';
import { environment } from 'src/environments/environment';
import { Term, TermAdapter } from '../models/term.model';
import { catchError, map } from 'rxjs/operators';
import { TranslateService } from '@ngx-translate/core';
import { CreateTerm } from '../models/createTerm';
import { CodeInput, TermStatus } from '../models/term-constants';
import { ScheduleResponse } from '../models/constants';
export interface TermListResponse {
  success?: boolean;
  terms?: Term[];
  message?: string;
}
export interface TermDetailResponse {
  success?: boolean;
  responseData?: Term;
  message?: string;
}
export interface CreateTermResponse {
  success: boolean;
  id?: number;
  message?: string;
  error?: any;
}

@Injectable({
  providedIn: 'root',
})
export class TermService {
  public apiUrl: string = environment.apiUrl;

  constructor(
    private readonly http: HttpClient,
    private readonly termAdapter: TermAdapter,
    private readonly translate: TranslateService,
  ) {
    if (environment.hasOwnProperty('apiUrl')) {
      this.apiUrl = environment.apiUrl;
    }
  }

  public getBatchesList(locationId: number): Observable<TermListResponse> {
    const params = new HttpParams().set('location', locationId);
    const url = this.apiUrl + 'batches';
    return this.http.get(url, { observe: 'response', params: params }).pipe(
      map((response: HttpResponse<any>) => {
        const status = response.status;
        if (status === HttpStatusCode.Ok) {
          const data = response.body.data;
          return {
            success: true,
            responseData: data.map((batches: any) =>
              this.termAdapter.adapt(batches),
            ),
          };
        } else {
          return { success: false };
        }
      }),
      catchError((res: HttpErrorResponse) => {
        return of({
          success: false,
          message: res.error,
        });
      }),
    );
  }

  public createBatch(postBody: CreateTerm): Observable<CreateTermResponse> {
    const url = this.apiUrl + 'terms';
    return this.http.post(url, postBody, { observe: 'response' }).pipe(
      map((response: HttpResponse<any>) => {
        if (response.status === HttpStatusCode.Created) {
          return {
            success: response.body.data.success,
            id: response.body.data.id,
          };
        } else {
          return { success: false };
        }
      }),
      catchError((err: HttpErrorResponse) => {
        return of({
          success: false,
          error: err.error.errors,
        });
      }),
    );
  }

  public verifyBatchCode(
    codeInput: CodeInput,
  ): Observable<{ success: boolean; message?: string; error?: string }> {
    const url = this.apiUrl + 'terms/verify-code';
    return this.http.post(url, codeInput, { observe: 'response' }).pipe(
      map((response: HttpResponse<any>) => {
        const status = response.status;
        if (status === HttpStatusCode.Ok) {
          return {
            success: true,
            message: this.translate.instant(
              'BATCHES.BATCH_CODE_VERIFIED_SUCCESS',
            ),
          };
        }
        return {
          success: false,
          error: this.translate.instant(`BATCHES.ERROR.${response.body.error}`),
        };
      }),
      catchError((response: HttpErrorResponse) => {
        return of({
          success: false,
          error: this.translate.instant(
            `BATCHES.ERROR.${response.error.error}`,
          ),
        });
      }),
    );
  }

  public getBatchesDeatails(termId: number): Observable<TermDetailResponse> {
    const url = this.apiUrl + 'terms/' + termId;
    return this.http.get(url, { observe: 'response' }).pipe(
      map((response: HttpResponse<any>) => {
        const status = response.status;
        if (status === HttpStatusCode.Ok) {
          const data = response.body.data;
          return {
            success: true,
            responseData: this.termAdapter.adapt(data),
          };
        } else {
          return { success: false };
        }
      }),
      catchError((res: HttpErrorResponse) => {
        return of({
          success: false,
          message: res.error,
        });
      }),
    );
  }

  public editTermDetails(
    termId: number,
    postBody: CreateTerm,
  ): Observable<CreateTermResponse> {
    const url = this.apiUrl + 'terms/' + termId;
    return this.http.patch(url, postBody, { observe: 'response' }).pipe(
      map((response: HttpResponse<any>) => {
        if (response.status === HttpStatusCode.Ok) {
          return {
            success: true,
            message: this.translate.instant('BATCHES.TERM_DETAILS_CHANGED'),
          };
        } else {
          return { success: false };
        }
      }),
      catchError((err: HttpErrorResponse) => {
        return of({
          success: false,
          error: err.error.errors,
        });
      }),
    );
  }

  public editTermFrequency(
    termId: number,
    postBody: ScheduleResponse,
  ): Observable<CreateTermResponse> {
    const url = this.apiUrl + 'terms/' + termId + '/schedule';
    return this.http.patch(url, postBody, { observe: 'response' }).pipe(
      map((response: HttpResponse<any>) => {
        if (response.status === HttpStatusCode.Ok) {
          return {
            success: true,
            message: this.translate.instant('BATCHES.TERM_FREQUENCY'),
          };
        } else {
          return { success: false };
        }
      }),
      catchError((err: HttpErrorResponse) => {
        return of({
          success: false,
          //message: this.translate.instant('GLOBAL.ERROR'),
          error: err.error.errors,
        });
      }),
    );
  }

  public cancelTerm(
    termId: number,
    postBody: any,
  ): Observable<CreateTermResponse> {
    const url = this.apiUrl + 'batches/' + termId + '/deactivate';
    return this.http.patch(url, postBody, { observe: 'response' }).pipe(
      map((response: HttpResponse<any>) => {
        if (response.status === HttpStatusCode.Ok) {
          return {
            success: true,
            message: this.translate.instant('BATCHES.TERM_CANCEL'),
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

  public editTermPayCycle(
    termId: number,
    postBody: number,
  ): Observable<CreateTermResponse> {
    const url = this.apiUrl + 'terms/' + termId;
    return this.http.put(url, postBody, { observe: 'response' }).pipe(
      map((response: HttpResponse<any>) => {
        if (response.status === HttpStatusCode.Ok) {
          return {
            success: true,
            message: this.translate.instant('BATCHES.TERM_PAYCYCLE'),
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

  getTerms(
    date?: Date | null,
    restrictCompletedTerms = false,
  ): Observable<TermListResponse> {
    const url = `${this.apiUrl}terms`;
    let params = new HttpParams();
    if (date) {
      const startOfYear = new Date(date.getFullYear(), 0, 1);
      const endOfYear = new Date(date.getFullYear(), 11, 31);
      params = params.set('dateFrom', startOfYear.toISOString());
      params = params.set('dateTo', endOfYear.toISOString());
    }

    return this.http.get(url, { observe: 'response', params }).pipe(
      map((response: HttpResponse<any>) => {
        const status = response.status;
        if (status === HttpStatusCode.Ok) {
          const data = restrictCompletedTerms
            ? response.body.data.filter(
                (term: Term) => term.runningStatus !== TermStatus.COMPLETED,
              )
            : response.body.data;
          return {
            success: true,
            terms: data.map((term: any) => new TermAdapter().adapt(term)),
          };
        } else {
          return { success: false };
        }
      }),
      catchError(() => {
        return of({ success: false });
      }),
    );
  }
}
