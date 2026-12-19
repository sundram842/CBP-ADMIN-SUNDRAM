import {
  CdkDragDrop,
  moveItemInArray,
  transferArrayItem,
} from '@angular/cdk/drag-drop';
import { Component, Input, OnDestroy } from '@angular/core';
import {
  AllocateStudentResponse,
  BatchService,
  EnrollmentListResponse,
  WaitingListResponse,
} from '../../data-providers/batch.service';
import { MatSnackBar } from '@angular/material/snack-bar';
import { TranslateService } from '@ngx-translate/core';
import { EnrollmentDetails } from '../../models/enrollment-list-constant';
import { Batch } from '../../models/batch.model';
import { SubscriptionBase } from 'src/app/global/utils/subscription-base';
import {
  AllocateStudentError,
  BatchAction,
  StudentSource,
} from '../../models/batch-constant';
import { MatDialog } from '@angular/material/dialog';
import { CancelBatchconfirmationComponent } from '../cancel-batchconfirmation/cancel-batchconfirmation.component';

@Component({
  selector: 'app-enrollments',
  templateUrl: './enrollments.component.html',
  styleUrls: ['./enrollments.component.scss'],
})
export class EnrollmentsComponent
  extends SubscriptionBase
  implements OnDestroy
{
  public loader: boolean = false;

  public showError: boolean = false;

  @Input() public batchId!: number;

  @Input() public batchDetails?: Batch;

  @Input() public permission!: boolean;

  public enrolledList!: EnrollmentDetails[];

  public waitingList!: EnrollmentDetails[];

  public paidCount!: number;

  public trialCount?: number;

  public paidStudentsList!: EnrollmentDetails[];

  public trialStudentsList!: EnrollmentDetails[];

  public studentSource = StudentSource;

  private studentId?: string;

  private moveTrialToAllocated: boolean = false;

  constructor(
    private readonly batchService: BatchService,
    private snackBar: MatSnackBar,
    private translate: TranslateService,
    private readonly dialog: MatDialog,
  ) {
    super();
  }

  public ngOnInit() {
    this.getEnrollmentList();
    this.getWaitingList();
  }

  public countOfTrialAndPaidStudents() {
    let pCount = 0;
    let tCount = 0;
    this.enrolledList?.forEach((value) => {
      if (value.source === this.studentSource.PAID) {
        pCount++;
      }
      if (value.source === this.studentSource.TRIAL) {
        tCount++;
      }
    });
    this.paidCount = pCount;
    this.trialCount = tCount;
  }

  public drop(event: CdkDragDrop<EnrollmentDetails[]>) {
    if (event.previousContainer?.data[0]?.source === this.studentSource.TRIAL) {
      this.moveTrialToAllocated = true;
    } else {
      this.moveTrialToAllocated = false;
    }
    if (
      this.batchDetails?.maxCapacity &&
      this.paidCount < this.batchDetails?.maxCapacity
    ) {
      if (event.previousContainer === event.container) {
        moveItemInArray(
          event.container?.data,
          event.previousIndex,
          event.currentIndex,
        );
      } else {
        if (event.distance?.x < 0) {
          const previousData = event.previousContainer?.data;
          const currentData = event.container?.data;

          if (previousData && currentData) {
            transferArrayItem(
              previousData,
              currentData,
              event.previousIndex,
              event.currentIndex,
            );
            this.openConfirmationDialog();
          }
        }
      }
    } else {
      this.openExceededCountConfirmationDialog();
    }
  }

  public getEnrollmentList(): void {
    this.loader = true;
    this.dataSubs.push(
      this.batchService
        .getEnrollmentList(this.batchId)
        .subscribe((res: EnrollmentListResponse) => {
          if (res?.success) {
            if (res.responseData) {
              this.enrolledList = res?.responseData;
            }
            this.getPaidAndTrialStudents();
            this.countOfTrialAndPaidStudents();
          } else {
            this.showError = true;
          }
          this.loader = false;
        }),
    );
  }

  public getPaidAndTrialStudents() {
    if (this.enrolledList) {
      this.paidStudentsList = this.enrolledList.filter(
        (user: EnrollmentDetails) =>
          user?.source === this.studentSource.PAID ||
          user?.source === this.studentSource.ADMIN_ALLOCATED,
      );

      this.trialStudentsList = this.enrolledList.filter(
        (user: EnrollmentDetails) => user?.source === this.studentSource.TRIAL,
      );
    }
  }

  public getWaitingList(): void {
    this.loader = true;
    this.dataSubs.push(
      this.batchService
        .getWaitingList(this.batchId)
        .subscribe((res: WaitingListResponse) => {
          if (res?.success && res?.responseData) {
            this.waitingList = res?.responseData;
          } else {
            this.showError = true;
          }
          this.loader = false;
        }),
    );
  }

  public studentDetails(event: EnrollmentDetails) {
    if (event?.studentDetails?.id) {
      this.studentId = event?.studentDetails?.id;
    }
  }

  public trialStudentDetails(event: EnrollmentDetails) {
    if (event?.id && event?.source) {
      this.studentId = event?.id;
    }
  }

  private allocateStudent(studentId: string) {
    this.dataSubs.push(
      this.batchService
        .allocateStudent(this.batchId, studentId, this.moveTrialToAllocated)
        .subscribe((res: AllocateStudentResponse) => {
          if (res?.success && res?.responseData) {
            if (
              res?.responseData[0]?.error ===
              AllocateStudentError.STUDENT_ALREADY_ENROLLED
            ) {
              this.snackBar.open(
                this.translate.instant('BATCHES.STUDENT_ALREADY_ENROLLED'),
                this.translate.instant('OK'),
                { duration: 5000 },
              );
            }
            this.getEnrollmentList();
            this.getWaitingList();
          } else {
            this.showError = true;
            if (
              res?.message === AllocateStudentError.STUDENT_CAPACITY_EXCEEDED
            ) {
              this.openExceededCountConfirmationDialog();
            } else {
              this.snackBar.open(
                this.translate.instant('GLOBAL.ERROR'),
                this.translate.instant('OK'),
                { duration: 5000 },
              );
            }
          }
        }),
    );
  }

  private openConfirmationDialog() {
    this.dialog
      .open(CancelBatchconfirmationComponent, {
        width: '400px',
        data: {
          action: BatchAction.ALLOCATE_STUDENT,
          maxCapacity: this.batchDetails?.maxCapacity,
          studentCount: this.paidCount,
        },
        disableClose: true,
      })
      .afterClosed()
      .subscribe((data: boolean) => {
        if (data) {
          if (this.studentId) {
            this.allocateStudent(this.studentId);
          }
        } else {
          this.getEnrollmentList();
          this.getWaitingList();
        }
      });
  }

  private openExceededCountConfirmationDialog() {
    this.dialog
      .open(CancelBatchconfirmationComponent, {
        width: '400px',
        data: {
          action: BatchAction.CAPACITY_EXCEEDED,
        },
        disableClose: true,
      })
      .afterClosed()
      .subscribe((data: boolean) => {
        if (data) {
          this.getEnrollmentList();
          this.getWaitingList();
        }
      });
  }

  public get isDragEnabled(): boolean {
    return (
      this.batchDetails?.status === 'cancelled' ||
      this.batchDetails?.status === 'completed' ||
      this.permission === false
    );
  }

  ngOnDestroy(): void {
    this.clearDataSubs();
  }
}
