import {
  HttpClient,
  HttpErrorResponse,
  HttpHeaders,
  HttpParams,
  HttpResponse,
  HttpStatusCode,
} from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable, Subject, of } from 'rxjs';
import { catchError, map } from 'rxjs/operators';
import { EnrollmentListResponse } from 'src/app/batch/data-providers/batch.service';
import { EnrollmentAdapter } from 'src/app/batch/models/enrollment-list-constant';
import { environment } from 'src/environments/environment';
import {
  ClassAttendanceEnum,
  Session,
  SessionAdapter,
  StudentAttendance,
  StudentAttendanceAdapter,
} from '../models/class.model';
import {
  ConflictClasses,
  ConflictClassesAdapter,
  EligibleStudnetsForJoinTrialList,
  Reward,
  RewardAdapter,
  StudentAttendanceAdapterList,
  StudentAttendanceList,
  StudentsBatches,
  StudentsBatchesAdapter,
  StudentsForTrialJoin,
} from '../models/student.model';
import {
  StudentDetails,
  StudentDetailsAdapter,
} from '../models/student-details';
import { RewardTransaction, RewardTransactionAdapter } from '../models/rewards';
import {
  ClassComments,
  ClassCommentsAdapter,
  ClassCommentsForm,
} from '../models/class-comments-update.model';
import {
  InvoiceSummary,
  InvoiceSummaryAdapter,
} from 'src/app/global/models/invoice-summary';
import { TranslateService } from '@ngx-translate/core';
import {
  InvoiceDetails,
  InvoiceDetailsAdapter,
} from '../models/invoice-details';
import {
  EnrollmentQuestionsData,
  InvoiceDetail,
} from 'src/mock-api/invoice-details';
import {
  GenericArrayResponse,
  LookupData,
  MembersList,
} from 'src/app/global/models/global-constants';
import { ClassAttendanceData } from 'src/mock-api/reward';
import {
  ClassAttendance,
  ClassAttendanceAdapter,
} from '../models/class-attendance';
import { studentDataForTrial } from 'src/mock-api/students';
import {
  EnrollmentDetailsResponse,
  GuardianAndEmergencyDetailsAdapter,
} from '../models/enrollments';
import { enrollmentsData } from 'src/mock-api/enrollments';

const studentData = {
  id: '4d1f1d22-1766-4875-8dce-9d2679b47912',
  email: 'aizensosuke1111@yopmail.com',
  gender: 'male',
  address: {
    id: 4,
    street_number: 761,
    suite: '3rd floor',
    street_name: 'East Windsor Tae Kwon',
    city: ' East Windsor',
    state_code: 'NJ',
    postal_code: '08520',
    country_code: 'US',
    latitude: '37.0902° N',
    longitude: '95.7129° W',
    landmark: 'Indian Grocery Store',
    last_modified_by: null,
    last_modified_at: null,
  },
  mobile: '(911)-001-0222',
  allergies: 'N',
  displayName: null,
  firstName: 'Aizen',
  lastName: 'Sosuke',
  isPrimary: false,
  lastModifiedAt: null,
  createdAt: '2024-06-26T05:41:39.559Z',
  lastModifiedBy: null,
  rewards: 0,
  isEmailVerified: true,
  referralCode: '4CDROF',
  referralCount: 0,
  isStudent: false,
  onboardingPending: false,
  onboardingAnswers: {
    addressId: 314,
  },
  age: 28,
};

export interface ClassDetailResponse {
  success: boolean;
  session?: Session;
  message?: string;
}

export interface ClassCommentsResponse {
  success: boolean;
  data?: ClassComments[];
  message?: string;
}

export interface InvoiceDetailsResponse {
  success: boolean;
  responseData?: InvoiceDetails;
  message?: string;
}

export interface StudentDetailResponse {
  success: boolean;
  data?: StudentDetails;
  message?: string;
}

export interface UpdateStudentsAttendance {
  studentId: string;
  attendance: ClassAttendanceEnum;
}

export interface AttendanceResponse {
  success: boolean;
  message?: string;
}

export interface ClassAttendanceResponse {
  success: boolean;
  attendance?: StudentAttendance[];
  message?: string;
}

export interface StudentAttendanceResponse {
  success: boolean;
  attendance?: StudentAttendanceList[];
  message?: string;
}

export interface ClassAttendanceForBatchResponse {
  success: boolean;
  responseData?: ClassAttendance[];
  message?: string;
}

export interface RewardResponse {
  success: boolean;
  responseData?: Reward;
  message?: string;
}

export interface PostClassCommentsResponse {
  success: boolean;
  message?: string;
}

export interface BatchsResponse {
  success: boolean;
  responseData?: StudentsBatches[];
  message?: string;
}

export interface RewardTransactionResponse {
  success: boolean;
  responseData?: RewardTransaction[];
  message?: string;
}

export interface OrderResponse {
  success: boolean;
  responseData?: InvoiceSummary[];
  message?: string;
}

export interface EligibleStudentsResponse {
  success: boolean;
  studentsData?: StudentsForTrialJoin[];
  message?: string;
}

export interface ConflictClassResponse {
  success: boolean;
  responseData?: ConflictClasses[];
  message?: string;
}

export interface PostTrialResponse {
  success: boolean;
  responseData?: any;
  message?: string;
}

export interface EnrollmentResponse {
  success: boolean;
  responseData?: EnrollmentDetailsResponse;
  message?: string;
}

@Injectable({
  providedIn: 'root',
})
export class ClassService {
  private apiUrl = environment.apiUrl;

  private dialogClosedSub = new Subject<void>();

  public dialogClose = this.dialogClosedSub.asObservable();

  constructor(
    private readonly http: HttpClient,
    private readonly enrollmentAdapter: EnrollmentAdapter,
    private readonly sessionAdapter: SessionAdapter,
    private readonly studentAttendanceAdapter: StudentAttendanceAdapter,
    private readonly studentAttendanceAdapterList: StudentAttendanceAdapterList,
    private rewardAdapter: RewardAdapter,
    private readonly studentBatchAdapter: StudentsBatchesAdapter,
    private rewardTransactionAdapter: RewardTransactionAdapter,
    private readonly studentDetailsAdapter: StudentDetailsAdapter,
    private readonly classCommentsAdapter: ClassCommentsAdapter,
    private readonly invoiceSummaryAdapter: InvoiceSummaryAdapter,
    private readonly invoiceDetailsAdapter: InvoiceDetailsAdapter,
    private readonly translate: TranslateService,
    private membersList: MembersList,
    private readonly classAttendanceAdapter: ClassAttendanceAdapter,
    private readonly eligibleStudentsAdapter: EligibleStudnetsForJoinTrialList,
    private readonly conflictClasses: ConflictClassesAdapter,
    private readonly enrollments: GuardianAndEmergencyDetailsAdapter,
  ) {}

  public triggerDialogClosed() {
    this.dialogClosedSub.next();
  }

  public getClassStudents(classId: number): Observable<EnrollmentListResponse> {
    const headers = new HttpHeaders().set('only-paid', 'true');
    const url = `${this.apiUrl}classes/${classId}/students`;
    return this.http.get(url, { observe: 'response', headers: headers }).pipe(
      map((response: HttpResponse<any>) => {
        if (response?.status === HttpStatusCode.Ok) {
          let enrollmentData: any[] = response.body.data;
          return {
            success: true,
            responseData: enrollmentData.map((enrollment) =>
              this.enrollmentAdapter.adapt(enrollment),
            ),
          };
        } else {
          return { success: true, responseData: [], message: 'no_content' };
        }
      }),
      catchError((errorResponse: HttpErrorResponse) => {
        return of({
          success: false,
          message: errorResponse.error,
        });
      }),
    );
  }

  public getStudentData(studentId: string): Observable<StudentDetailResponse> {
    const url = `${this.apiUrl}customers/${studentId}`;
    return this.http.get(url, { observe: 'response' }).pipe(
      map((response: HttpResponse<any>) => {
        if (response?.status === HttpStatusCode.Ok) {
          const studentDetails: any = response?.body?.data;
          return {
            success: true,
            data: this.studentDetailsAdapter.adapt(studentDetails),
          };
        } else {
          return { success: false };
        }
      }),
      catchError((errorResponse: HttpErrorResponse) => {
        if (environment.useMockApi) {
          return of({
            success: true,
            data: studentData,
          });
        } else {
          return of({
            success: false,
            message: errorResponse?.error?.errors[0]?.code,
          });
        }
      }),
    );
  }

  public getEnrollmentQuestions(id: string): Observable<any> {
    const url = `${this.apiUrl}orders/${id}/enrollment-questions`;
    return this.http.get(url, { observe: 'response' }).pipe(
      map((response: HttpResponse<any>) => {
        const status = response?.status;
        if (status === HttpStatusCode?.Ok) {
          const data = response.body?.data;
          return {
            success: true,
            responseData: data,
          };
        } else {
          return { success: true };
        }
      }),
      catchError((error: HttpErrorResponse) => {
        if (environment.useMockApi) {
          return of({
            success: true,
            responseData: EnrollmentQuestionsData.data,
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

  public getEnrollmentAnswers(id: string): Observable<EnrollmentResponse> {
    const url = `${this.apiUrl}orders/${id}/enrollment-answers`;
    return this.http.get(url, { observe: 'response' }).pipe(
      map((response: HttpResponse<any>) => {
        const status = response?.status;
        if (status === HttpStatusCode?.Ok) {
          const data = response.body?.data;
          return {
            success: true,
            responseData: this.enrollments.adapt(data),
          };
        } else {
          return { success: true };
        }
      }),
      catchError((error: HttpErrorResponse) => {
        if (environment.useMockApi) {
          return of({
            success: true,
            responseData: this.enrollments.adapt(enrollmentsData),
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

  public getInvoiceDetails(id: string): Observable<InvoiceDetailsResponse> {
    const url = `${this.apiUrl}orders/${id}`;
    return this.http.get(url, { observe: 'response' }).pipe(
      map((response: HttpResponse<any>) => {
        const status = response?.status;
        if (status === HttpStatusCode?.Ok) {
          const data = response.body?.data;
          return {
            success: true,
            responseData: this.invoiceDetailsAdapter.adapt(data),
          };
        } else {
          return { success: true };
        }
      }),
      catchError((error: HttpErrorResponse) => {
        if (environment.useMockApi) {
          return of({
            success: true,
            responseData: this.invoiceDetailsAdapter.adapt(InvoiceDetail.data),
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

  public getMembersList(): Observable<GenericArrayResponse<LookupData>> {
    const url: string = `${this.apiUrl}users/connected-users`;
    const headers = new HttpHeaders().append('context', 'members');

    let params = new HttpParams();
    const selectedCustomer = localStorage.getItem('customer');
    if (selectedCustomer) {
      params = params.append('excludeUsers', selectedCustomer);
    }
    return this.http
      .get(url, { observe: 'response', params, headers: headers })
      .pipe(
        map((response: HttpResponse<any>) => {
          const status = response?.status;
          if (status === HttpStatusCode?.Ok) {
            const data = response?.body?.data;
            return {
              success: true,
              data: data.map((memberData: any) =>
                this.membersList.adapt(memberData),
              ),
            };
            // return { success: true, responseData: data.map((batch: any) => this.batchAdapter.adapt(batch)), };
          } else {
            return { success: true, data: [] };
          }
        }),
        catchError(() => {
          {
            return of({ success: false, data: [] });
          }
        }),
      );
  }

  public getStudentDetails(
    classId: number,
    studentId: string,
  ): Observable<StudentDetailResponse> {
    const headers = new HttpHeaders().set('Impersonation-Id', studentId);
    const url = `${this.apiUrl}classes/${classId}/student-details`;
    return this.http.get(url, { observe: 'response', headers: headers }).pipe(
      map((response: HttpResponse<any>) => {
        if (response?.status === HttpStatusCode.Ok) {
          let studentDetails: any = response.body.data;
          return {
            success: true,
            data: this.studentDetailsAdapter.adapt(studentDetails),
          };
        } else {
          return { success: false };
        }
      }),
      catchError((errorResponse: HttpErrorResponse) => {
        return of({
          success: false,
          message: errorResponse?.error?.errors[0]?.code,
        });
      }),
    );
  }

  public getClassDetails(classId: number): Observable<ClassDetailResponse> {
    const headers = new HttpHeaders().set('fetch-class', 'true');
    const url = `${this.apiUrl}classes/${classId}`;
    return this.http.get(url, { observe: 'response', headers: headers }).pipe(
      map((response: HttpResponse<any>) => {
        if (response?.status === HttpStatusCode.Ok) {
          let classDetails: any = response.body.data;
          return {
            success: true,
            session: this.sessionAdapter.adapt(classDetails),
          };
        } else {
          return { success: false };
        }
      }),
      catchError((errorResponse: HttpErrorResponse) => {
        return of({
          success: false,
          message: errorResponse?.error,
        });
      }),
    );
  }

  public getCLassComments(classId: number): Observable<ClassCommentsResponse> {
    const url: string = `${this.apiUrl}classes/${classId}/updates`;
    return this.http.get(url, { observe: 'response' }).pipe(
      map((response: HttpResponse<any>) => {
        const status = response?.status;
        if (status === HttpStatusCode?.Ok) {
          const data = response?.body?.data;
          return {
            success: true,
            data: data.map((classComments: any) =>
              this.classCommentsAdapter.adapt(classComments),
            ),
          };
        } else {
          return {
            success: true,
          };
        }
      }),
      catchError(() => {
        return of({
          success: false,
        });
      }),
    );
  }

  public saveClassAttendance(
    classId: number,
    studentAttendance: UpdateStudentsAttendance[],
  ): Observable<AttendanceResponse> {
    // For testing saveAttendance fail scenarios
    // return of({ success: false });
    const url = `${this.apiUrl}classes/${classId}/attendance`;
    return this.http.post(url, studentAttendance, { observe: 'response' }).pipe(
      map((response: HttpResponse<any>) => {
        if (response?.status === HttpStatusCode.Ok) {
          return { success: true };
        } else {
          return { success: false };
        }
      }),
      catchError((errorResponse: HttpErrorResponse) => {
        return of({
          success: false,
          message: errorResponse?.error?.errors[0]?.error,
        });
      }),
    );
  }

  public postClassComment(
    classUpdates: ClassCommentsForm,
  ): Observable<PostClassCommentsResponse> {
    const url = `${this.apiUrl}classes/notify`;
    return this.http.post(url, classUpdates, { observe: 'response' }).pipe(
      map((response: HttpResponse<any>) => {
        if (response?.status === HttpStatusCode.Created) {
          return { success: true };
        } else {
          return { success: false };
        }
      }),
      catchError((errorResponse: HttpErrorResponse) => {
        return of({
          success: false,
          message: errorResponse?.error?.errors[0]?.error,
        });
      }),
    );
  }

  public getClassAttendance(
    classId: number,
  ): Observable<ClassAttendanceResponse> {
    const url = `${this.apiUrl}classes/${classId}/attendance`;
    return this.http.get(url, { observe: 'response' }).pipe(
      map((response: HttpResponse<any>) => {
        if (response?.status === HttpStatusCode.Ok) {
          let attendance: any[] = response.body.data;
          return {
            success: true,
            attendance: attendance.map((record) =>
              this.studentAttendanceAdapter.adapt(record),
            ),
          };
        } else {
          return { success: true, message: 'no_content' };
        }
      }),
      catchError((errorResponse: HttpErrorResponse) => {
        return of({
          success: false,
          message: errorResponse.error,
        });
      }),
    );
  }

  public getStudentAttendance(
    batchId: number,
    studentId: string,
  ): Observable<StudentAttendanceResponse> {
    const url = `${this.apiUrl}classes/${batchId}/student-attendence`;
    let headers = new HttpHeaders().append('Impersonation-Id', studentId);
    return this.http.get(url, { observe: 'response', headers: headers }).pipe(
      map((response: HttpResponse<any>) => {
        if (response?.status === HttpStatusCode.Ok) {
          let attendance = response.body.data;
          return {
            success: true,
            attendance: attendance.map((record: StudentAttendanceList) =>
              this.studentAttendanceAdapterList.adapt(record),
            ),
            // data: [],
          };
        } else {
          return { success: true, message: 'no_content' };
        }
      }),
      catchError((errorResponse: HttpErrorResponse) => {
        return of({
          success: false,
          message: errorResponse.error,
        });
      }),
    );
  }

  public getMemberRewards(impersonationId: string): Observable<RewardResponse> {
    const rewardHeader = new HttpHeaders({
      'impersonation-id': impersonationId,
    });
    const urlRef = `${this.apiUrl}rewards/summary`;
    return this.http
      .get(urlRef, { observe: 'response', headers: rewardHeader })
      .pipe(
        map((response: HttpResponse<any>) => {
          const status = response?.status;
          if (status === HttpStatusCode.Ok) {
            const data = response.body.data;
            return {
              success: true,
              responseData: this.rewardAdapter.adapt(data),
            };
          } else {
            return { success: true };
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

  public getStudentAttendanceForBatch(
    impersonationId: string,
    batchId: number,
  ): Observable<ClassAttendanceForBatchResponse> {
    const params = new HttpParams().set('batchId', batchId);
    const urlRef = `${this.apiUrl}users/${impersonationId}/student-attendance`;
    return this.http.get(urlRef, { observe: 'response', params: params }).pipe(
      map((response: HttpResponse<any>) => {
        const status = response?.status;
        if (status === HttpStatusCode.Ok) {
          const data = response?.body?.data;
          return {
            success: true,
            responseData: data.map((classAttendance: any) =>
              this.classAttendanceAdapter.adapt(classAttendance),
            ),
          };
        } else {
          return { success: true };
        }
      }),
      catchError((error: HttpErrorResponse) => {
        if (environment.useMockApi) {
          return of({
            success: true,
            responseData: ClassAttendanceData.data.map((attendance: any) =>
              this.classAttendanceAdapter.adapt(attendance),
            ),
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

  public getRewardTransaction(
    impersonationId: string,
  ): Observable<RewardTransactionResponse> {
    const rewardHeader = new HttpHeaders({
      'impersonation-id': impersonationId,
    });
    const urlRef = `${this.apiUrl}rewards/transactions`;
    return this.http
      .get(urlRef, { observe: 'response', headers: rewardHeader })
      .pipe(
        map((response: HttpResponse<any>) => {
          const status = response?.status;
          if (status === HttpStatusCode.Ok) {
            const data = response.body.data;
            return {
              success: true,
              responseData: data.map((transaction: any) =>
                this.rewardTransactionAdapter.adapt(transaction),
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

  public getStudentBatches(
    studentId: string,
    onlyPaidEnrollment = 'false',
  ): Observable<BatchsResponse> {
    const url = `${this.apiUrl}batches/${studentId}/enrolled`;
    const headers = new HttpHeaders().set(
      'only-paid-enrollment',
      onlyPaidEnrollment,
    );
    return this.http.get(url, { observe: 'response', headers: headers }).pipe(
      map((response: HttpResponse<any>) => {
        if (response?.status === HttpStatusCode.Ok) {
          let attendance = response?.body?.data;
          return {
            success: true,
            responseData: attendance.map((value: any) =>
              this.studentBatchAdapter.adapt(value),
            ),
          };
        } else {
          return { success: true, message: 'no_content' };
        }
      }),
      catchError((errorResponse: HttpErrorResponse) => {
        return of({
          success: false,
          message: errorResponse.error,
        });
      }),
    );
  }

  public getStudentOrders(studentId: string): Observable<OrderResponse> {
    const url = `${this.apiUrl}customers/${studentId}/enrollments`;
    return this.http.get(url, { observe: 'response' }).pipe(
      map((response: HttpResponse<any>) => {
        const status = response?.status;
        if (status === HttpStatusCode?.Ok) {
          const data: any[] = response.body?.data;
          return {
            success: true,
            responseData: data.map((item) => {
              return this.invoiceSummaryAdapter.adapt(item);
            }),
          };
        } else {
          return { success: true, responseData: [] };
        }
      }),
      catchError(() => {
        if (environment.useMockApi) {
          return of({
            success: true,
          });
        } else {
          return of({
            success: false,
            message: this.translate.instant('GLOBAL.ERROR'),
          });
        }
      }),
    );
  }

  public getEligibleStudentsForTrail(
    batchId: number,
    keyWord: string,
  ): Observable<EligibleStudentsResponse> {
    const url = `${this.apiUrl}batches/${batchId}/eligible-students`;
    const params = new HttpParams().append('keyWord', keyWord);
    return this.http.get(url, { observe: 'response', params }).pipe(
      map((response: HttpResponse<any>) => {
        if (response.status === HttpStatusCode.Ok) {
          const data = response?.body?.data;
          return {
            success: true,
            studentsData: data
              ? data?.map((values: StudentsForTrialJoin) =>
                  this.eligibleStudentsAdapter.adapt(values),
                )
              : [],
          };
        } else {
          return {
            success: true,
            studentsData: [],
          };
        }
      }),
      catchError((error: HttpErrorResponse) => {
        if (environment.useMockApi) {
          return of({
            success: true,
            studentsData: studentDataForTrial.map((values: any) =>
              this.eligibleStudentsAdapter.adapt(values),
            ),
          });
        } else {
          return of({
            success: false,
            message: error.error.errors[0].code,
          });
        }
      }),
    );
  }

  public getConflictClasses(
    studentId: string,
    batchId: number,
  ): Observable<ConflictClassResponse> {
    const url = `${this.apiUrl}batches/${batchId}/student-conflict-classes`;
    const params = new HttpParams().append('studentId', studentId);
    return this.http.get(url, { observe: 'response', params }).pipe(
      map((response: HttpResponse<any>) => {
        if (response.status === HttpStatusCode.Ok) {
          const data = response?.body?.data;
          return {
            success: true,
            responseData: data
              ? data?.map((values: ConflictClassResponse) =>
                  this.conflictClasses.adapt(values),
                )
              : [],
          };
        } else {
          return {
            success: true,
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

  public enableTrialClass(classId: number): Observable<ClassDetailResponse> {
    const url = `${this.apiUrl}classes/trial/${classId}/enable`;
    return this.http.patch(url, '', { observe: 'response' }).pipe(
      map((response: HttpResponse<any>) => {
        if (response?.status === HttpStatusCode.Ok) {
          return {
            success: true,
          };
        } else {
          return { success: false };
        }
      }),
      catchError((errorResponse: HttpErrorResponse) => {
        return of({
          success: false,
          message: errorResponse?.error?.errors[0]?.code,
        });
      }),
    );
  }

  public postTrialAnswers(
    batchId: number,
    classId: { classId: number },
    impersonationId: string,
  ): Observable<PostTrialResponse> {
    const api = `${this.apiUrl}batches/${batchId}/trial`;
    const header = new HttpHeaders({
      'impersonation-id': impersonationId,
    });
    return this.http
      .post(api, classId, { observe: 'response', headers: header })
      .pipe(
        map((response: HttpResponse<any>) => {
          if (response.status === HttpStatusCode.Ok) {
            const data = response?.body?.data;
            return {
              success: true,
              responseData: data,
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
