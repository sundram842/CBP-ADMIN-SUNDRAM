import { Component, Inject } from '@angular/core';
import {
  MAT_DIALOG_DATA,
  MatDialog,
  MatDialogRef,
} from '@angular/material/dialog';
import { EditConfirmationComponent } from 'src/app/global/components/edit-confirmation/edit-confirmation.component';
import { CancelReasonComponent } from '../cancel-reason/cancel-reason.component';
import {
  Attendance,
  BatchAction,
  CancelData,
  PublishErrors,
  StartClassError,
} from '../../models/batch-constant';
import {
  BatchService,
  PublishResponse,
  StartResponse,
} from '../../data-providers/batch.service';
import { SubscriptionBase } from 'src/app/global/utils/subscription-base';
import { MatSnackBar } from '@angular/material/snack-bar';
import { TranslateService } from '@ngx-translate/core';

@Component({
  selector: 'app-cancel-batchconfirmation',
  templateUrl: './cancel-batchconfirmation.component.html',
  styleUrls: ['./cancel-batchconfirmation.component.scss'],
})
export class CancelBatchconfirmationComponent extends SubscriptionBase {
  public batchCancel = BatchAction;

  public override: boolean = false;

  public publishErrors = PublishErrors;

  public remainingSlots?: number;

  public featureDate: boolean = false;

  public attendance = Attendance;

  public startClassConstant = StartClassError;

  constructor(
    private dialogRef: MatDialogRef<EditConfirmationComponent>,
    private dialog: MatDialog,
    @Inject(MAT_DIALOG_DATA) public data: CancelData,
    private batchService: BatchService,
    private snackbar: MatSnackBar,
    private translate: TranslateService,
  ) {
    super();
    if (this.data?.maxCapacity && this.data?.studentCount)
      this.remainingSlots = this.data?.maxCapacity - this.data?.studentCount;
    else this.remainingSlots = this.data?.maxCapacity;
  }

  ngOnInit(): void {
    if (!this.data?.featureDate) {
      return;
    }
    if (new Date().getDate() < new Date(this.data?.featureDate).getDate()) {
      this.featureDate = true;
    }
  }

  public dialogClose(): void {
    this.dialogRef.close();
  }

  public dialogOpen() {
    if (this.data.action) {
      this.dialog
        .open(CancelReasonComponent, {
          width: '650px',
          panelClass: ['batch_cancellation', 'class_cancellation'].includes(
            this.data?.action,
          )
            ? ['fullscreenpopup', 'cancelBatchStepperPopUp']
            : ['custommodal', 'cancelBatchStepperPopUp'],
          disableClose: true,
          data: {
            action: this.data?.action,
            batchId: this.data?.batchId,
            batchTitle: this.data?.batchTitle,
          },
        })
        .afterClosed()
        .subscribe((result) => {
          if (result) {
            this.batchService.triggerDialogClosed();
            this.dialogRef.close(true);
          } else {
            this.dialogRef.close();
          }
        });
    }
  }

  public closeConfirmationPopup() {
    this.dialogRef.close(true);
  }

  public openStartAndMarkDialog() {
    if (this.data?.action === this.batchCancel.START_CLASS && this.data?.id) {
      this.dataSubs.push(
        this.batchService.startClass(this.data?.id).subscribe({
          next: (response: StartResponse) => {
            if (response?.success) {
              this.snackbar.open(
                this.translate.instant('CLASSES.SUCCESSFULLY_STARTED_CLASS'),
                this.translate.instant('GLOBAL.ok'),
                {
                  duration: 5000,
                },
              );
              this.dialogRef.close(true);
              this.batchService.triggerDialogClosed();
            } else {
              if (
                response?.message ===
                this.startClassConstant.ERROR_INVALID_INSTRUCTOR_ID
              ) {
                this.snackbar.open(
                  this.translate.instant('BATCHES.ERROR.INVALID_INSTRUCTOR'),
                  this.translate.instant('GLOBAL.ok'),
                  { duration: 5000 },
                );
                this.dialogRef.close(false);
              } else {
                this.snackbar.open(
                  this.translate.instant('GLOBAL.ERROR'),
                  this.translate.instant('GLOBAL.ok'),
                  { duration: 5000 },
                );
                this.dialogRef.close(false);
              }
            }
          },
          error: (error) => {
            console.log(error);
          },
        }),
      );
    }
    if (
      this.data?.action === this.batchCancel.COMPLETE_CLASS &&
      this.data?.id
    ) {
      this.dataSubs.push(
        this.batchService.completedClass(this.data?.id).subscribe({
          next: (response) => {
            if (response.success) {
              this.snackbar.open(
                this.translate.instant('CLASSES.SUCCESSFULLY_COMPLETED'),
                this.translate.instant('GLOBAL.ok'),
                {
                  duration: 5000,
                },
              );
              this.dialogRef.close(true);
              this.batchService.triggerDialogClosed();
            } else {
              this.snackbar.open(
                this.translate.instant('GLOBAL.ERROR'),
                this.translate.instant('GLOBAL.ok'),
                { duration: 5000 },
              );
              this.dialogRef.close(false);
            }
          },
          error: (error) => {
            console.log(error);
          },
        }),
      );
    }
  }

  public publishBatch() {
    if (this.data?.batchId) {
      this.dataSubs.push(
        this.batchService
          .publishBatch(this.data?.batchId, !this.override)
          .subscribe({
            next: (response: PublishResponse) => {
              if (response?.success) {
                this.dialogRef.close(true);
                this.snackbar.open(
                  this.translate.instant('PUBLISH.PUBLISH_SUCCESSFULLY'),
                  this.translate.instant('GLOBAL.ok'),
                  {
                    duration: 5000,
                  },
                );
              } else {
                this.dialogRef.close();
                if (
                  this.publishErrors.ERROR_BATCH_ALREADY_STARTED ===
                  response?.message
                ) {
                  this.snackBar(response?.message);
                } else if (
                  this.publishErrors.ERROR_INSTRUCTOR_CLASSES_CONFLICT ===
                  response?.message
                ) {
                  this.snackBar(response?.message);
                } else if (
                  this.publishErrors.ERROR_INSTRUCTOR_NOT_FOUND ===
                  response?.message
                ) {
                  this.snackBar(response?.message);
                } else if (
                  this.publishErrors.ERROR_OVERRIDE_FALSE_SCHEDULE_CONFLICT ===
                  response?.message
                ) {
                  this.snackBar(response?.message);
                } else {
                  this.snackbar.open(
                    this.translate.instant('GLOBAL.ERROR'),
                    this.translate.instant('GLOBAL.ok'),
                    {
                      duration: 5000,
                    },
                  );
                }
              }
            },
          }),
      );
    }
  }

  public snackBar(message: string) {
    this.snackbar.open(
      this.translate.instant(`PUBLISH.ERROR.${message}`),
      this.translate.instant('GLOBAL.ok'),
      {
        duration: 5000,
      },
    );
  }

  public popupClose() {
    this.dialogRef.close(true);
  }
}
