import { Component, Inject, OnDestroy, OnInit, ViewChild } from '@angular/core';
import {
  BatchService,
  ReasonsTypeResponse,
} from '../../data-providers/batch.service';
import {
  UntypedFormControl,
  UntypedFormGroup,
  Validators,
} from '@angular/forms';
import {
  BatchAction,
  Cancel,
  CancelAction,
  CancelClassErrors,
  CancelData,
} from '../../models/batch-constant';
import {
  MAT_DIALOG_DATA,
  MatDialog,
  MatDialogRef,
} from '@angular/material/dialog';
import { MatSnackBar } from '@angular/material/snack-bar';
import { TranslateService } from '@ngx-translate/core';
import { SubscriptionBase } from 'src/app/global/utils/subscription-base';
import { Reasons } from '../../models/reasons';
import {
  EnrolledResponse,
  EnrolledStudents,
} from '../../models/enrolled-students';
import { MatTableDataSource } from '@angular/material/table';
import { MatButtonToggleGroup } from '@angular/material/button-toggle';
import { MatStepper } from '@angular/material/stepper';
import { ClassRewardStudents, RefundType } from '../../models/batch-constants';
import { reasonFormValidator } from '../../models/custom-form-validator';
import { onlyWhitespaceValidator } from 'src/app/global/components/custom-validation/no-white-space-validator';
import { MatRadioChange } from '@angular/material/radio';
@Component({
  selector: 'app-cancel-reason',
  templateUrl: './cancel-reason.component.html',
  styleUrls: ['./cancel-reason.component.scss'],
})
export class CancelReasonComponent
  extends SubscriptionBase
  implements OnInit, OnDestroy
{
  public reasonForm: UntypedFormGroup = new UntypedFormGroup({});

  public BatchCancel = BatchAction;

  public batchId!: number;

  public CancelReasons?: Reasons[];

  public showError!: boolean;

  public errorMessage: any;

  public loader?: boolean;

  public reason?: string;

  public dataSource!: MatTableDataSource<EnrolledStudents>;

  public enrolledStudents?: EnrolledResponse;

  public cancelAction = CancelAction;

  public refund = RefundType;

  public rewardStudents = ClassRewardStudents;

  @ViewChild('stepper') private stepper?: MatStepper;

  public enableOtherReasonField: boolean = false;

  public cancelclass = CancelClassErrors;

  reasons = [
    { id: 1, reasons: 'UnForresionCircumstances' },
    { id: 2, reasons: 'Venue or facility issues' },
    { id: 3, reasons: 'Instaructor Unavailability' },
  ];

  public refundType = [
    { id: 1, name: 'Source account' },
    { id: 2, name: 'rewards' },
  ];

  constructor(
    private readonly batchService: BatchService,
    @Inject(MAT_DIALOG_DATA) public data: CancelData,
    private dialog: MatDialog,
    private matSnackBar: MatSnackBar,
    private readonly translate: TranslateService,
    private dialogRef: MatDialogRef<CancelReasonComponent>,
  ) {
    super();
  }

  ngOnInit(): void {
    if (this.data?.action === this.BatchCancel.BATCH_CANCELLATION) {
      this.reason = 'cancelling';
    }
    if (this.data?.action === this.BatchCancel.UNPUBLISHED) {
      this.reason = 'Unpublish';
    }
    if (this.data?.action) {
      this.getReasons(this.data?.action);
    }
    this.prepareForm();
  }

  private prepareForm() {
    this.reasonForm = new UntypedFormGroup({
      cancelReasonId: new UntypedFormControl('', [Validators.required]),
      cancelReason: new UntypedFormControl('', {
        validators: [
          reasonFormValidator,
          Validators.required,
          onlyWhitespaceValidator,
        ],
      }),
      text: new UntypedFormControl(false),
      refundType: new UntypedFormControl('', [Validators.required]),
    });
  }

  public getReasons(action: string) {
    this.loader = true;
    this.dataSubs.push(
      this.batchService.getReasonsType(action).subscribe({
        next: (response: ReasonsTypeResponse) => {
          if (response.success) {
            this.CancelReasons = response.responseData;
          } else {
            this.errorMessage = response?.message;
          }
          this.loader = false;
        },
        error: (e) => {
          console.log(e);
        },
      }),
    );
  }

  public getEnrolledStudents(id: number) {
    this.loader = true;
    let refundType = this.reasonForm?.get('refundType')?.value;
    if (refundType === this.refund.FORM_SOURCE_ACCOUNT) {
      refundType = this.refund.SOURCE_ACCOUNT;
    }
    if (refundType === this.refund.FORM_REWARDS) {
      refundType = this.refund.REWARDS;
    }
    if (this.data?.action === BatchAction.BATCH_CANCELLATION) {
      this.dataSubs.push(
        this.batchService
          .getEnrolledStudents(id, this.cancelAction.CANCEL_BATCH, refundType)
          .subscribe({
            next: (res) => {
              if (res.responseData && res.success) {
                this.dataSource = new MatTableDataSource<EnrolledStudents>(
                  res.responseData?.enrolledStudentResponse,
                );
                this.enrolledStudents = res.responseData;
              } else {
                this.errorMessage = res.message;
              }
              this.loader = false;
            },
          }),
      );
    }
    if (this.data?.action === BatchAction.CLASS_CANCELLATION) {
      this.dataSubs.push(
        this.batchService
          .getClassEnrolledStudents(
            id,
            this.cancelAction.CANCEL_CLASS,
            refundType,
          )
          .subscribe({
            next: (res) => {
              if (res.responseData && res.success) {
                this.dataSource = new MatTableDataSource<EnrolledStudents>(
                  res.responseData?.enrolledStudentResponse,
                );
                this.enrolledStudents = res.responseData;
              } else {
                this.errorMessage = res.message;
              }
              this.loader = false;
            },
          }),
      );
    }
  }

  public cancelOrUnpublish() {
    if (
      this.BatchCancel.UNPUBLISHED === this.data?.action &&
      this.data?.batchId
    ) {
      const postBody = this.reasonForm.get('cancelReason')?.value;
      this.dataSubs.push(
        this.batchService
          .postUnpublish(this.data?.batchId, postBody)
          .subscribe({
            next: (res) => {
              if (res.success) {
                this.matSnackBar.open(
                  this.translate.instant('UNPUBLISH.UNPUBLISH_SUCCESSFULLY'),
                  this.translate.instant('GLOBAL.ok'),
                  { duration: 5000 },
                );
                this.dialogRef.close(true);
              } else {
                this.showError = true;
                this.errorMessage = res.message;
                this.matSnackBar.open(
                  this.translate.instant(`BATCHES.ERROR.${this.errorMessage}`),
                  this.translate.instant('OK'),
                  {
                    duration: 5000,
                  },
                );
              }
              this.dialogRef.close();
            },
            error: (e) => {
              console.log(e);
            },
          }),
      );
    }
    if (
      this.BatchCancel.BATCH_CANCELLATION === this.data.action &&
      this.data.batchId
    ) {
      this.loader = true;
      let postBody = Cancel.cancelBindForm(this.reasonForm.value);
      this.dataSubs.push(
        this.batchService.batchCancel(this.data?.batchId, postBody).subscribe({
          next: (res) => {
            if (res.success) {
              this.matSnackBar.open(
                this.translate.instant('CANCEL.CANCEL_SUCCESSFULLY', {
                  title: 'Batch',
                }),
                this.translate.instant('GLOBAL.ok'),
                { duration: 5000 },
              );
            } else {
              this.showError = true;
              this.errorMessage = res.message;
              this.matSnackBar.open(
                this.translate.instant(`BATCHES.ERROR.${this.errorMessage}`),
                this.translate.instant('OK'),
                {
                  duration: 5000,
                },
              );
            }
            this.loader = false;
            this.dialogRef.close(true);
          },
        }),
      );
    }
    if (
      this.BatchCancel.CLASS_CANCELLATION === this.data.action &&
      this.data.batchId
    ) {
      this.loader = true;
      let postBody = Cancel.cancelBindForm(this.reasonForm.value);
      this.dataSubs.push(
        this.batchService.classCancel(this.data?.batchId, postBody).subscribe({
          next: (res) => {
            if (res.success) {
              this.matSnackBar.open(
                this.translate.instant('CANCEL.CANCEL_SUCCESSFULLY', {
                  title: 'Class',
                }),
                this.translate.instant('GLOBAL.ok'),
                { duration: 5000 },
              );
              this.dialogRef.close(true);
            } else {
              this.showError = true;
              this.errorMessage = res.message;
              if (
                this.errorMessage ===
                this.cancelclass.ERROR_CLASS_ALREADY_CANCELLED
              ) {
                this.snackBarOpen(this.errorMessage);
              } else if (
                this.errorMessage ===
                this.cancelclass.ERROR_CLASS_ID_IS_REQUIRED
              ) {
                this.snackBarOpen(this.errorMessage);
              } else if (
                this.errorMessage === this.cancelclass.ERROR_CLASS_NOT_FOUND
              ) {
                this.snackBarOpen(this.errorMessage);
              } else if (
                this.errorMessage === this.cancelclass.ERROR_INVALID_CANCEL_ID
              ) {
                this.snackBarOpen(this.errorMessage);
              } else if (
                this.errorMessage ===
                this.cancelclass.ERROR_INVALID_CANCEL_REASON
              ) {
                this.snackBarOpen(this.errorMessage);
              } else {
                this.matSnackBar.open(
                  this.translate.instant(`GLOBAL.ERROR`),
                  this.translate.instant('OK'),
                  {
                    duration: 5000,
                  },
                );
              }
              this.dialogRef.close(false);
            }
          },
        }),
      );
    }
  }

  public onRadioChange(event: MatRadioChange) {
    this.reasonForm.controls?.text.setValue(
      event.value === this.refund.FORM_OTHERS,
    );
  }

  public snackBarOpen(message: string) {
    this.matSnackBar.open(
      this.translate.instant(`BATCHES.ERROR.${message}`),
      this.translate.instant('OK'),
      {
        duration: 5000,
      },
    );
  }

  public onButtonChange(group: MatButtonToggleGroup) {
    let selectedLocation = group.value;
    this.reasonForm.controls?.refundType.patchValue(selectedLocation);
    if (this.data?.batchId) {
      this.getEnrolledStudents(this.data?.batchId);
    }
    this.stepper?.next();
  }

  ngOnDestroy(): void {
    this.clearDataSubs();
  }
}
