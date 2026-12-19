/* eslint-disable @typescript-eslint/no-shadow */
import {
  HttpClient,
  HttpErrorResponse,
  HttpHeaders,
  HttpParams,
  HttpResponse,
  HttpStatusCode,
} from '@angular/common/http';

import { BehaviorSubject, Observable, Subject, of } from 'rxjs';
import { catchError, map } from 'rxjs/operators';
import { environment } from 'src/environments/environment';
import {
  Batch,
  BatchAdapter,
  Frequency,
  InstructorClasses,
  InstructorClassesAdapter,
  Instructors,
  InstructorsListAdapter,
} from '../models/batch.model';
import { CodeInput } from 'src/app/term/models/term-constants';
import { CreateFrequency, UpdateFrequency } from '../models/update-frequency';
import { UpdateEligibility, WaitListAdapter } from '../models/batch-constant';
import { Plan, PlanAdapter } from '../models/plan';
import { batchPlans } from 'src/mock-api/batch-plan';
import { TranslateService } from '@ngx-translate/core';
import { Injectable } from '@angular/core';
import {
  BatchAvailableInstructorAdapter,
  BatchAvailableInstructors,
  ClassAvailableInstructor,
  ClassAvailableInstructorAdapter,
} from 'src/app/user/models/instructors';
import {
  AllocateStudent,
  AllocateStudentAdapter,
  EnrollmentAdapter,
  EnrollmentDetails,
} from '../models/enrollment-list-constant';
import { Session, SessionAdapter } from 'src/app/class/models/class.model';
import { ReasonAdapter, Reasons } from '../models/reasons';
import { Schedule, ScheduleAdapter } from '../models/schedule';
import {
  EnrolledResponse,
  EnrolledResponseAdapter,
} from '../models/enrolled-students';
import {
  CancelClassDetails,
  NotificationDataAdapter,
} from '../models/bulk.notifications';
import { ChangeClassInstructor } from '../models/instructor-constant';
import { StudentAdapter, Students } from 'src/app/student/models/student';
import { StudentsList } from 'src/mock-api/invoice-details';
import { RewardDetail } from 'src/mock-api/reward';
import { PostBatchDetails } from 'src/app/class/components/student-reward-form/student-reward-form.component';
import {
  RewardDetailAdapter,
  RewardDetails,
} from 'src/app/class/models/reward';
import {
  LocationDetail,
  LocationDetailAdapter,
} from '../models/location-detail';

export interface CreateClassResponse {
  success: boolean;
  message?: string;
}
export interface BatchListResponse {
  success: boolean;
  responseData?: Batch[];
  message?: string;
}

export interface BatchListResponseByInstructorId {
  success: boolean;
  responseData?: InstructorClasses;
  message?: string;
}

export interface StudentsListResponse {
  success: boolean;
  responseData?: Students[];
  message?: string;
}

export interface WaitingListResponse {
  success: boolean;
  responseData?: EnrollmentDetails[];
  message?: string;
}

export interface AllocateStudentResponse {
  success: boolean;
  responseData?: AllocateStudent[];
  message?: string;
}

export interface EnrollmentListResponse {
  success: boolean;
  responseData?: EnrollmentDetails[];
  message?: string;
}
export interface BatchDetailResponse {
  success: boolean;
  responseData?: Batch;
  message?: string;
}
export interface SessionListResponse {
  success: boolean;
  responseData?: Session[];
  message?: string;
}

export interface BatchPlanResponse {
  success: boolean;
  plan?: Plan[];
  message?: string;
}

export interface AddNewPlans {
  success: boolean;
  batchId?: number;
  message?: string;
}
export interface VisibilityResponse {
  success: boolean;
  responseData?: number;
  message?: string;
}

export interface BatchFeeResponse {
  success: boolean;
  batchId?: number;
  message?: string;
}
export interface BatchInstructorResponse {
  success: boolean;
  responseData?: BatchAvailableInstructors[];
  message?: string;
}

export interface ClassInstructorResponse {
  success: boolean;
  responseData?: ClassAvailableInstructor[];
  message?: string;
}

export interface InstructorPatchResponse {
  success: boolean;
  responseData?: number;
  message?: string;
}

export interface BatchEligibility {
  success: boolean;
  message?: string;
  responseData?: number;
}
export interface InstructorsListResponse {
  success: boolean;
  message?: string;
  responseData?: Instructors[];
}

export interface ClassDateFilter {
  dateFrom: Date;
  dateTo: Date;
  limit: number;
}

export interface ReasonsTypeResponse {
  success: boolean;
  responseData?: Reasons[];
  message?: string;
}

export interface CancelResponse {
  success: boolean;
  message?: string;
}

export interface StartResponse {
  success: boolean;
  message?: string;
}

export interface PublishResponse {
  success: boolean;
  message?: string;
}

export interface UnpublishResponse {
  success: boolean;
  message?: string;
}
export interface PostBatchDetailsResponse {
  success: boolean;
  message?: boolean;
  data?: RewardDetails;
}
export interface ScheduleResponse {
  success: boolean;
  responseData?: Schedule[];
  message?: string;
}

export interface CancelRequest {
  cancelReason?: string;
  refundType: string;
  text?: boolean;
  cancelReasonId?: number;
}

export interface EnrolledResponses {
  success: boolean;
  responseData?: EnrolledResponse;
  message?: string;
}

export interface ClassDetails {
  success: boolean;
  responseData?: CancelClassDetails;
  message?: string;
}
export interface LocationDetailsResponse {
  success: boolean;
  responseData?: LocationDetail;
  message?: string;
}
@Injectable({
  providedIn: 'root',
})
export class BatchService {
  private loaderSubject = new BehaviorSubject<boolean>(false);

  public loaderState = this.loaderSubject.asObservable();

  public showLoader() {
    this.loaderSubject.next(true);
  }

  public hideLoader() {
    this.loaderSubject.next(false);
  }

  private apiUrl: string = environment.apiUrl;

  //public apiUrl: string = '';
  private dialogClosedSub = new Subject<void>();

  public dialogClose = this.dialogClosedSub.asObservable();

  constructor(
    private readonly http: HttpClient,
    private readonly translate: TranslateService,
    private readonly batchAdapter: BatchAdapter,
    private readonly waitAdapter: WaitListAdapter,
    private readonly allocateStudentAdapter: AllocateStudentAdapter,
    private readonly enrollmentAdapter: EnrollmentAdapter,
    private readonly sessionAdapter: SessionAdapter,
    private readonly planAdapter: PlanAdapter,
    private readonly instructorsListAdapter: InstructorsListAdapter,
    private readonly instructorAdapter: BatchAvailableInstructorAdapter,
    private readonly classInstructorAdapter: ClassAvailableInstructorAdapter,
    private readonly reasonsAdapter: ReasonAdapter,
    private readonly scheduleAdapter: ScheduleAdapter,
    private readonly rewardDetailAdapter: RewardDetailAdapter,
    private readonly enrolledAdapter: EnrolledResponseAdapter,
    private readonly notificationAdapter: NotificationDataAdapter,
    private readonly studentAdapter: StudentAdapter,
    private readonly locationDetailAdapter: LocationDetailAdapter,
    private readonly instructorsClasses: InstructorClassesAdapter,
  ) {
    if (environment.hasOwnProperty('apiUrl')) {
      this.apiUrl = environment.apiUrl;
    }
  }

  public triggerDialogClosed() {
    this.dialogClosedSub.next();
  }

  public createClass(postBody: Batch): Observable<CreateClassResponse> {
    const url = `${this.apiUrl}batches`;
    return this.http.post(url, postBody, { observe: 'response' }).pipe(
      map((response: HttpResponse<any>) => {
        if (response.status === HttpStatusCode.Created) {
          return { success: true };
        } else {
          return { success: false };
        }
      }),
      catchError((error: HttpErrorResponse) => {
        return of({
          success: false,
          message: error.error.errors[0].code,
        });
      }),
    );
  }

  public getStudentsList(postBody: number[]): Observable<StudentsListResponse> {
    //const params = new HttpParams().set('termId', batchId);
    let params = new HttpParams();

    params =
      postBody.length > 0 ? params.set('batchIds', postBody.join(',')) : params;
    const url = `${this.apiUrl}users`;
    return this.http.get(url, { observe: 'response', params: params }).pipe(
      map((response: HttpResponse<any>) => {
        if (response.status === HttpStatusCode.Ok) {
          const data = response.body.data;
          return {
            success: true,
            responseData: data.map((students: any) =>
              this.studentAdapter.adapt(students),
            ),
          };
        } else {
          return { success: false };
        }
      }),
      catchError((errorResponse: HttpErrorResponse) => {
        console.log(environment);

        if (environment.useMockApi) {
          return of({
            success: true,
            responseData: StudentsList.data.map((students: any) =>
              this.studentAdapter.adapt(students),
            ),
          });
        } else {
          return of({
            success: false,
            message: errorResponse.error,
          });
        }
      }),
    );
  }

  public getBatchDetailsByparams(
    batchId: number,
  ): Observable<BatchDetailResponse> {
    const params = new HttpParams().set('termId', batchId);
    const url = `${this.apiUrl}batches`;
    return this.http.get(url, { observe: 'response', params: params }).pipe(
      map((response: HttpResponse<any>) => {
        const status = response.status;
        if (status === HttpStatusCode.Ok) {
          const data = response.body.data;
          return {
            success: true,
            responseData: data.map((classes: any) =>
              this.batchAdapter.adapt(classes),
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

  public getBatchesList(
    onlyEnrolledBatches: boolean,
    id?: string,
  ): Observable<BatchListResponse> {
    const urlRef = `${this.apiUrl}batches`;
    let params = new HttpParams();

    if (id) {
      params = params
        .set('onlyEnrolledBatches', onlyEnrolledBatches)
        .set('instructorId', id);
    } else {
      params = params.set('onlyEnrolledBatches', onlyEnrolledBatches);
    }
    return this.http.get(urlRef, { observe: 'response', params: params }).pipe(
      map((response: HttpResponse<any>) => {
        const status = response.status;
        if (status === HttpStatusCode.Ok) {
          const data = response.body.data;
          return {
            success: true,
            responseData: data.map((classes: any) =>
              this.batchAdapter.adapt(classes),
            ),
          };
        } else {
          return { success: false };
        }
      }),
      catchError((error: HttpErrorResponse) => {
        return of({
          success: false,
          message: error.error.errors[0].code,
        });
      }),
    );
  }

  public getLocationDetail(
    locationId: string,
  ): Observable<LocationDetailsResponse> {
    const url = `${this.apiUrl}locations/details/${locationId}`;
    return this.http.get(url, { observe: 'response' }).pipe(
      map((response: HttpResponse<any>) => {
        const statusCode = response.status;
        if (statusCode === HttpStatusCode.Ok) {
          const data = response.body.data;
          return {
            success: true,
            responseData: this.locationDetailAdapter.adapt(data),
          };
        } else {
          return { success: false };
        }
      }),
      catchError((error: HttpErrorResponse) => {
        return of({
          success: false,
          message: error.error.errors[0].code,
        });
      }),
    );
  }

  public getBatchesListByTermId(termId: number): Observable<BatchListResponse> {
    const params = new HttpParams().set('termId', termId);
    const url = `${this.apiUrl}batches`;
    return this.http.get(url, { observe: 'response', params: params }).pipe(
      map((response: HttpResponse<any>) => {
        const status = response.status;
        if (status === HttpStatusCode.Ok) {
          const data = response.body.data;
          return {
            success: true,
            responseData: data.map((classes: any) =>
              this.batchAdapter.adapt(classes),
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

  public getBatchesListByInstructorId(
    id: string,
  ): Observable<BatchListResponseByInstructorId> {
    const url = `${this.apiUrl}batches/${id}/batches`;
    return this.http.get(url, { observe: 'response' }).pipe(
      map((response: HttpResponse<any>) => {
        const status = response.status;
        if (status === HttpStatusCode.Ok) {
          const data = response?.body?.data;
          return {
            success: true,
            responseData: this.instructorsClasses.adapt(data),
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

  public getClassesList(termId: number): Observable<BatchListResponse> {
    const params = new HttpParams().set('termId', termId);
    const url = `${this.apiUrl}classes`;
    return this.http.get(url, { observe: 'response', params: params }).pipe(
      map((response: HttpResponse<any>) => {
        const status = response.status;
        if (status === HttpStatusCode.Ok) {
          const data = response.body.data;
          return {
            success: true,
            responseData: data.map((classes: any) =>
              this.batchAdapter.adapt(classes),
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

  public getEnrollmentList(
    batchId: number,
  ): Observable<EnrollmentListResponse> {
    const headers = new HttpHeaders().set('fetch-waitlist-converted', 'true');
    const url = `${this.apiUrl}batches/${batchId}/students`;
    return this.http.get(url, { observe: 'response', headers: headers }).pipe(
      map((response: HttpResponse<any>) => {
        const status = response.status;
        if (status === HttpStatusCode.Ok) {
          const data = response.body.data;
          return {
            success: true,
            responseData: data.map((classes: any) =>
              this.enrollmentAdapter.adapt(classes),
            ),
          };
        } else {
          return { success: true };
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

  public getWaitingList(batchId: number): Observable<WaitingListResponse> {
    const url = `${this.apiUrl}batches/${batchId}/trial-waitlist`;
    return this.http.get(url, { observe: 'response' }).pipe(
      map((response: HttpResponse<any>) => {
        const status = response.status;
        if (status === HttpStatusCode.Ok) {
          const data = response.body.data;
          return {
            success: true,
            //responseData: this.waitAdapter.adapt(data)
            responseData: data.map((classes: any) =>
              this.waitAdapter.adapt(classes),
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

  public allocateStudent(
    batchId: number,
    studentId: string,
    moveTrialToAllocated: boolean,
  ): Observable<AllocateStudentResponse> {
    const url = `${this.apiUrl}batches/${batchId}/allocate-student`;

    const headers = new HttpHeaders().set(
      'move_trial_to_allocated',
      moveTrialToAllocated.toString(),
    );
    const studentIds = { studentIds: [studentId] };
    return this.http
      .post(url, studentIds, { observe: 'response', headers: headers })
      .pipe(
        map((response: HttpResponse<any>) => {
          const status = response.status;
          if (status === HttpStatusCode.Ok) {
            const data = response?.body?.data;
            return {
              success: true,
              responseData: data.map((allocateStudentData: any) =>
                this.allocateStudentAdapter.adapt(allocateStudentData),
              ),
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

  public getBatchClasses(batchId: number): Observable<SessionListResponse> {
    const url = `${this.apiUrl}batches/${batchId}/classes`;
    return this.http.get(url, { observe: 'response' }).pipe(
      map((response: HttpResponse<any>) => {
        const status = response.status;
        if (status === HttpStatusCode.Ok) {
          const data = response.body.data;
          return {
            success: true,
            responseData: data.map((sessions: any) =>
              this.sessionAdapter.adapt(sessions),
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

  public getClassesListByLocation(
    classDateFilter?: ClassDateFilter,
    instructorId?: string,
  ): Observable<SessionListResponse> {
    let url = `${this.apiUrl}classes/location`;
    let params = new HttpParams();
    const header = new HttpHeaders().append('fetch-all-class', 'true');
    if (instructorId) {
      params = params.set('instructorId', instructorId);
    }
    if (classDateFilter) {
      url += `?dateFrom=${classDateFilter.dateFrom.toISOString()}&dateTo=${classDateFilter.dateTo.toISOString()}&limit=${
        classDateFilter.limit
      }`;
    }
    return this.http
      .get(url, { observe: 'response', headers: header, params })
      .pipe(
        map((response: HttpResponse<any>) => {
          const status = response.status;
          if (status === HttpStatusCode.Ok) {
            const data = response.body.data;
            return {
              success: true,
              responseData: data.map((sessions: any) =>
                this.sessionAdapter.adapt(sessions),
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

  public cancelSession(sessionId: number): Observable<SessionListResponse> {
    const url = `${this.apiUrl}sessions/${sessionId}/cancel`;
    return this.http.patch(url, {}, { observe: 'response' }).pipe(
      map((response: HttpResponse<any>) => {
        if (response.status === HttpStatusCode.Ok) {
          return { success: true };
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

  public getBatchDetails(id: number): Observable<BatchDetailResponse> {
    const url = `${this.apiUrl}batches/${id}`;
    return this.http.get(url, { observe: 'response' }).pipe(
      map((response: HttpResponse<any>) => {
        const status = response.status;
        if (status === HttpStatusCode.Ok) {
          const data = response.body.data;
          return {
            success: true,
            responseData: this.batchAdapter.adapt(data),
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

  public updateBatchDetails(
    data: Batch,
    id: number,
  ): Observable<BatchDetailResponse> {
    const urlRef = `${this.apiUrl}batches/${id}`;
    return this.http.patch(urlRef, data, { observe: 'response' }).pipe(
      map((response: HttpResponse<any>) => {
        const status = response.status;
        if (status === HttpStatusCode.Ok) {
          const item = response.body.data;
          return {
            success: true,
            responseData: this.batchAdapter.adapt(item),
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

  public updateVisibility(
    id: number,
    valueToUpdate: boolean,
  ): Observable<VisibilityResponse> {
    const url = `${this.apiUrl}batches/${id}/visibility`;
    return this.http
      .patch(url, { visibility: valueToUpdate }, { observe: 'response' })
      .pipe(
        map((response: HttpResponse<any>) => {
          const status = response.status;
          if (status === HttpStatusCode.Ok) {
            const data = response.body?.data;
            return {
              success: true,
              responseData: data.id,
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

  public updateFrequency(
    postData: UpdateFrequency,
    id: number,
  ): Observable<BatchDetailResponse> {
    const urlRef = `${this.apiUrl}batches/${id}/frequency`;

    return this.http.put(urlRef, postData, { observe: 'response' }).pipe(
      map((response: HttpResponse<any>) => {
        const status = response.status;
        if (status === HttpStatusCode.Ok) {
          return {
            success: true,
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

  public updateFrequencyEligibility(
    data: UpdateFrequency,
    id: number,
  ): Observable<BatchEligibility> {
    const urlRef = `${this.apiUrl}batches/${id}/frequency-eligibility`;

    return this.http.post(urlRef, data, { observe: 'response' }).pipe(
      map((response: HttpResponse<any>) => {
        const status = response.status;
        if (status === HttpStatusCode.Ok || status === HttpStatusCode.Created) {
          const item = response.body.data;
          return {
            success: true,
            batchId: item.id,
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

  public updateEligibilityCheck(
    data: UpdateEligibility,
    id: number,
  ): Observable<BatchDetailResponse> {
    const urlRef = `${this.apiUrl}batches/${id}/update-eligibility-check`;

    return this.http.post(urlRef, data, { observe: 'response' }).pipe(
      map((response: HttpResponse<any>) => {
        const status = response.status;
        if ((status === HttpStatusCode.Ok, status === HttpStatusCode.Created)) {
          const item = response.body.data;
          return {
            success: true,
            responseData: this.batchAdapter.adapt(item),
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

  public updateEligibilityCriteria(
    data: UpdateEligibility,
    id: number,
  ): Observable<BatchDetailResponse> {
    const urlRef = `${this.apiUrl}batches/${id}/eligibility-criteria`;
    return this.http.put(urlRef, data, { observe: 'response' }).pipe(
      map((response: HttpResponse<any>) => {
        const status = response.status;
        if (status === HttpStatusCode.Ok) {
          const item = response.body.data;
          return {
            success: true,
            responseData: this.batchAdapter.adapt(item),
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

  public updateBatchInstructor(
    data: number,
    id: number,
  ): Observable<InstructorPatchResponse> {
    const urlRef = `${this.apiUrl}batches/${id}/instructor`;
    return this.http
      .patch(urlRef, { instructorId: data }, { observe: 'response' })
      .pipe(
        map((response: HttpResponse<any>) => {
          const status = response.status;
          if (status === HttpStatusCode.Ok) {
            const item = response.body.data;
            return {
              success: true,
              responseData: item.id,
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

  public updateClassInstructor(
    data: ChangeClassInstructor,
    id: number,
  ): Observable<InstructorPatchResponse> {
    const urlRef = `${this.apiUrl}classes/${id}/instructor`;
    return this.http.put(urlRef, data, { observe: 'response' }).pipe(
      map((response: HttpResponse<any>) => {
        const status = response.status;
        if (status === HttpStatusCode.Ok) {
          const item = response.body.data;
          return {
            success: true,
            responseData: item.id,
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

  public updateBatch(
    data: Frequency,
    id: number,
  ): Observable<BatchDetailResponse> {
    const urlRef = `${this.apiUrl}/batch/${id}/update`;

    return this.http.put(urlRef, data, { observe: 'response' }).pipe(
      map((response: HttpResponse<any>) => {
        const status = response.status;
        if (status === HttpStatusCode.Ok) {
          const item = response.body.data;
          return {
            success: true,
            responseData: this.batchAdapter.adapt(item),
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

  public editBatchRule(
    data: Batch,
    id: string,
  ): Observable<BatchDetailResponse> {
    const urlRef = `${this.apiUrl}/batch-rule/${id}/update`;

    return this.http.put(urlRef, data, { observe: 'response' }).pipe(
      map((response: HttpResponse<any>) => {
        const status = response.status;
        if (status === HttpStatusCode.Ok) {
          const item = response.body.data;
          return {
            success: true,
            responseData: this.batchAdapter.adapt(item),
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

  public editBatchfrequency(
    data: Batch,
    id: number,
  ): Observable<BatchDetailResponse> {
    const urlRef = `${this.apiUrl}/batch-frequency/${id}/update`;

    return this.http.put(urlRef, data, { observe: 'response' }).pipe(
      map((response: HttpResponse<any>) => {
        const status = response.status;
        if (status === HttpStatusCode.Ok) {
          const item = response.body.data;
          return {
            success: true,
            responseData: this.batchAdapter.adapt(item),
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

  public getInstructorsList(): Observable<InstructorsListResponse> {
    const url = `${this.apiUrl}batches/instructors`;
    return this.http.get(url, { observe: 'response' }).pipe(
      map((res: HttpResponse<any>) => {
        const status = res.status;
        if (status === HttpStatusCode.Ok) {
          return {
            success: true,
            responseData: res.body.data.map((data: any) =>
              this.instructorsListAdapter.adapt(data),
            ),
          };
        } else {
          return {
            success: false,
            responseData: [],
          };
        }
      }),
      catchError((error: HttpErrorResponse) => {
        return of({
          success: false,
          message: error.error.errors[0].code,
        });
      }),
    );
  }

  public updateBatchFee(
    batchId: number,
    batchFee: number,
  ): Observable<BatchFeeResponse> {
    const url = `${this.apiUrl}batches/${batchId}/base-fee`;
    return this.http
      .patch(url, { feePerClass: batchFee }, { observe: 'response' })
      .pipe(
        map((response: HttpResponse<any>) => {
          const status = response.status;
          if (status === HttpStatusCode.Ok) {
            return {
              success: true,
              batchId: response.body.data.id,
            };
          } else {
            return {
              success: false,
            };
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

  public verifyBatchCode(
    codeInput: CodeInput,
  ): Observable<{ success: boolean; message?: string; error?: string }> {
    const url = `${this.apiUrl}batches/verify-code`;
    return this.http.post(url, codeInput, { observe: 'response' }).pipe(
      map((response: HttpResponse<any>) => {
        const status = response.status;
        if (status === HttpStatusCode.Ok) {
          return {
            success: true,
            message: this.translate.instant(
              'BATCH.BATCH_CODE_VERIFIED_SUCCESS',
            ),
          };
        }
        return {
          success: false,
          error: this.translate.instant(`BATCH.ERROR.${response.body.error}`),
        };
      }),
      catchError((response: HttpErrorResponse) => {
        return of({
          success: false,
          error: response.error.errors[0].code,
        });
      }),
    );
  }

  public getBatchPlans(batchId: number): Observable<BatchPlanResponse> {
    const url: string = `${this.apiUrl}batches/${batchId}/plans`;
    return this.http.get(url, { observe: 'response' }).pipe(
      map((response: HttpResponse<any>) => {
        const status = response?.status;
        if (status === HttpStatusCode?.Ok) {
          const data = response?.body?.data;
          return {
            success: true,
            plan: data.map((plan: any) => this.planAdapter.adapt(plan)),
          };
        } else {
          return { success: true, batch: {} };
        }
      }),
      catchError(() => {
        if (environment.useMockApi) {
          return of({
            success: true,
            plan: batchPlans.data.map((plan: any) =>
              this.planAdapter.adapt(plan),
            ),
          });
        } else {
          return of({
            success: false,
            message: this.translate.instant('BATCH.ERROR_MESSAGE'),
          });
        }
      }),
    );
  }

  public getTerms(): Observable<any> {
    const url: string = `${this.apiUrl}terms`;
    return this.http.get(url, { observe: 'response' }).pipe(
      map((response) => {
        const status = response?.status;
        if (status === HttpStatusCode.Ok) {
          console.log(response);
        } else {
          console.log(response);
        }
      }),
      catchError((error: HttpErrorResponse) => {
        return of({
          success: false,
          message: error.error.errors[0].code,
        });
      }),
    );
  }

  public getBatchInstructors(
    batchId: number,
  ): Observable<BatchInstructorResponse> {
    const url = `${this.apiUrl}batches/${batchId}/eligible-instructors`;
    return this.http.get(url, { observe: 'response' }).pipe(
      map((response: HttpResponse<any>) => {
        const status = response.status;
        if (status === HttpStatusCode.Ok) {
          const data = response.body.data;
          return {
            success: true,
            responseData: data.map((item: any) =>
              this.instructorAdapter.adapt(item),
            ),
          };
        } else {
          return {
            success: false,
            responseData: [],
          };
        }
      }),
      catchError((error: HttpErrorResponse) => {
        return of({
          success: false,
          message: error.error.errors[0].code,
        });
      }),
    );
  }

  public getClassInstructors(
    batchId: number,
  ): Observable<ClassInstructorResponse> {
    const url = `${this.apiUrl}classes/eligible-instructors/${batchId}`;
    return this.http.get(url, { observe: 'response' }).pipe(
      map((response: HttpResponse<any>) => {
        const status = response.status;
        if (status === HttpStatusCode.Ok) {
          const data = response.body.data;
          return {
            success: true,
            responseData: data.map((item: any) =>
              this.classInstructorAdapter.adapt(item),
            ),
          };
        } else {
          return {
            success: false,
            responseData: [],
          };
        }
      }),
      catchError((error: HttpErrorResponse) => {
        return of({
          success: false,
          message: error.error.errors[0].code,
        });
      }),
    );
  }

  public postAddPlans(
    batchId: number,
    postBody: Plan,
  ): Observable<AddNewPlans> {
    const url = `${this.apiUrl}batches/${batchId}/plans`;
    return this.http.post(url, postBody, { observe: 'response' }).pipe(
      map((response: HttpResponse<any>) => {
        if (
          response.status === HttpStatusCode.Ok ||
          response.status === HttpStatusCode.Created
        ) {
          return {
            success: true,
            id: response.body.data.id,
          };
        } else {
          return {
            success: false,
          };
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

  public updatePlans(
    data: Plan,
    planId: string,
    batchId: number,
  ): Observable<AddNewPlans> {
    const url = `${this.apiUrl}batches/${batchId}/plans/${planId}`;
    return this.http.put(url, data, { observe: 'response' }).pipe(
      map((response: HttpResponse<any>) => {
        const status = response.status;
        if (status === HttpStatusCode.Ok) {
          return {
            success: true,
            id: response.body.data.id,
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

  public getApplicapableBatches(
    id: number,
    termId: number,
  ): Observable<BatchListResponse> {
    const url = `${this.apiUrl}batches/${termId}/incomplete`;

    let params = new HttpParams();
    params = params.append('exclude', id.toString());
    return this.http.get(url, { observe: 'response', params }).pipe(
      map((response: HttpResponse<any>) => {
        const status = response.status;
        if (status === HttpStatusCode.Ok) {
          const data = response.body.data;
          return {
            success: true,
            responseData: data.map((details: any) =>
              this.batchAdapter.adapt(details),
            ),
          };
        } else {
          return {
            success: false,
          };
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

  public getReasonsType(reasonType: string): Observable<ReasonsTypeResponse> {
    const url = `${this.apiUrl}reasons/type/${reasonType}`;
    return this.http.get(url, { observe: 'response' }).pipe(
      map((response: HttpResponse<any>) => {
        const status = response.status;
        if (status === HttpStatusCode.Ok) {
          const data = response.body.data;
          return {
            success: true,
            responseData: data.map((reasons: any) =>
              this.reasonsAdapter.adapt(reasons),
            ),
          };
        } else {
          return {
            success: false,
          };
        }
      }),
      catchError((error: HttpErrorResponse) => {
        return of({
          success: false,
          responseData: error?.error?.errors[0]?.code,

          //message: this.translate.instant('GLOBAL.ERROR'),
        });
      }),
    );
  }

  public postUnpublish(
    batchId: number,
    postBody: string,
  ): Observable<UnpublishResponse> {
    const url = `${this.apiUrl}batches/${batchId}/unpublish`;
    return this.http.post(url, postBody, { observe: 'response' }).pipe(
      map((response: HttpResponse<any>) => {
        const status = response.status;
        if (
          status === HttpStatusCode.Ok ||
          response.status === HttpStatusCode.Created
        ) {
          return {
            success: true,
          };
        } else {
          return {
            success: false,
          };
        }
      }),
      catchError((error: HttpErrorResponse) => {
        return of({
          success: false,
          message: error.error.errors[0].code,
        });
      }),
    );
  }

  public postReward(
    postBody: any,
    studentId: string,
  ): Observable<UnpublishResponse> {
    const url = `${this.apiUrl}rewards/${studentId}`;
    return this.http.post(url, postBody, { observe: 'response' }).pipe(
      map((response: HttpResponse<any>) => {
        const status = response?.status;
        if (
          status === HttpStatusCode.Ok ||
          response.status === HttpStatusCode.Created
        ) {
          return {
            success: true,
          };
        } else {
          return {
            success: false,
          };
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

  public postBatchDetails(
    studentId: string,
    postBody: PostBatchDetails,
  ): Observable<PostBatchDetailsResponse> {
    const url = `${this.apiUrl}rewards/${studentId}/calculate-rewards`;
    return this.http.post(url, postBody, { observe: 'response' }).pipe(
      map((response: HttpResponse<any>) => {
        const status = response?.status;
        if (
          status === HttpStatusCode.Ok ||
          response.status === HttpStatusCode.Created
        ) {
          const data = response?.body?.data;
          return {
            success: true,
            data: this.rewardDetailAdapter.adapt(data),
          };
        } else {
          return {
            success: false,
          };
        }
      }),
      catchError((error: HttpErrorResponse) => {
        if (environment.useMockApi) {
          return of({
            success: true,
            data: this.rewardDetailAdapter.adapt(RewardDetail.data),
          });
        } else {
          return of({
            success: false,
            message: error?.error?.errors[0]?.code,
          });
        }
      }),
    );
  }

  public batchCancel(
    batchId: number,
    body: CancelRequest,
  ): Observable<CancelResponse> {
    const url = `${this.apiUrl}batches/${batchId}/cancel`;
    return this.http.patch(url, body, { observe: 'response' }).pipe(
      map((response: HttpResponse<any>) => {
        const status = response.status;
        if (status === HttpStatusCode.Ok) {
          return {
            success: true,
          };
        } else {
          return {
            success: false,
          };
        }
      }),
      catchError((error: HttpErrorResponse) => {
        return of({
          success: false,
          message: error.error.errors[0].code,
        });
      }),
    );
  }

  public classCancel(
    batchId: number,
    body: CancelRequest,
  ): Observable<CancelResponse> {
    const url = `${this.apiUrl}classes/${batchId}/cancel`;
    return this.http.patch(url, body, { observe: 'response' }).pipe(
      map((response: HttpResponse<any>) => {
        const status = response.status;
        if (status === HttpStatusCode.Ok) {
          return {
            success: true,
          };
        } else {
          return {
            success: false,
          };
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

  public getEnrolledStudents(
    id: number,
    type: string,
    refundType: string,
  ): Observable<EnrolledResponses> {
    const url = `${this.apiUrl}batches/${id}/students`;
    let headers = new HttpHeaders();
    headers = headers.append('event-type', type);
    headers = headers.append('refund-type', refundType);
    return this.http.get(url, { observe: 'response', headers: headers }).pipe(
      map((response: HttpResponse<any>) => {
        const status = response.status;
        if (status === HttpStatusCode.Ok) {
          const data = response.body.data;
          return {
            success: true,
            responseData: this.enrolledAdapter.adapt(data),
          };
        } else {
          return {
            success: false,
          };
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

  public getClassEnrolledStudents(
    id: number,
    type: string,
    refundType: string,
  ): Observable<EnrolledResponses> {
    const url = `${this.apiUrl}classes/${id}/students`;
    let headers = new HttpHeaders();
    headers = headers.append('event-type', type);
    headers = headers.append('refund-type', refundType);
    return this.http.get(url, { observe: 'response', headers: headers }).pipe(
      map((response: HttpResponse<any>) => {
        const status = response.status;
        if (status === HttpStatusCode.Ok) {
          const data = response.body.data;
          return {
            success: true,
            responseData: this.enrolledAdapter.adapt(data),
          };
        } else {
          return {
            success: false,
          };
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

  public postSlots(
    postBody: CreateFrequency,
    termEndDate: Date,
  ): Observable<ScheduleResponse> {
    const termEndDateStr = termEndDate.toString();
    const headers = new HttpHeaders().set('term-end-date', termEndDateStr);
    const url = `${this.apiUrl}batches/slots`;
    return this.http
      .post(url, postBody, { observe: 'response', headers: headers })
      .pipe(
        map((response: HttpResponse<any>) => {
          const status = response.status;
          if (
            status === HttpStatusCode.Ok ||
            response.status === HttpStatusCode.Created
          ) {
            const data = response.body.data;
            return {
              success: true,
              responseData: data.map((timings: any) =>
                this.scheduleAdapter.adapt(timings),
              ),
            };
          } else {
            return {
              success: false,
            };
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

  public publishBatch(
    id: number,
    override: boolean,
  ): Observable<PublishResponse> {
    const url = `${this.apiUrl}batches/${id}/publish`;
    return this.http
      .post(url, { override: override }, { observe: 'response' })
      .pipe(
        map((response: HttpResponse<any>) => {
          const status = response.status;
          if (
            status === HttpStatusCode.Ok ||
            response.status === HttpStatusCode.Created
          ) {
            return {
              success: true,
            };
          } else {
            return {
              success: false,
            };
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

  public bulkNotificatonsStatus(
    id: number,
    action: string,
  ): Observable<ClassDetails> {
    const url = `${this.apiUrl}classes/${id}/bulk-item-notification-status`;
    let header = new HttpHeaders().append('event-type', action);
    return this.http.get(url, { observe: 'response', headers: header }).pipe(
      map((response: HttpResponse<any>) => {
        const status = response?.status;
        if (status === HttpStatusCode.Ok) {
          const data = response?.body?.data;
          return {
            success: true,
            responseData: this.notificationAdapter.adapt(data),
          };
        } else {
          return {
            success: false,
          };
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

  public startClass(classId: number): Observable<StartResponse> {
    const url = `${this.apiUrl}classes/${classId}/start`;
    return this.http.patch(url, '', { observe: 'response' }).pipe(
      map((response: HttpResponse<any>) => {
        const status = response.status;
        if (status === HttpStatusCode.Ok) {
          return {
            success: true,
          };
        } else {
          return {
            success: false,
          };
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

  public completedClass(classId: number) {
    const url = `${this.apiUrl}classes/${classId}/complete`;
    return this.http.patch(url, '', { observe: 'response' }).pipe(
      map((response: HttpResponse<any>) => {
        const status = response.status;
        if (status === HttpStatusCode.Ok) {
          return {
            success: true,
          };
        } else {
          return {
            success: false,
          };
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
