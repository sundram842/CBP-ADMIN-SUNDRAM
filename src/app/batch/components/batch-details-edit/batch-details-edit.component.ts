import { Component, Inject, OnDestroy, OnInit } from '@angular/core';
import {
  AbstractControl,
  UntypedFormControl,
  UntypedFormGroup,
  Validators,
} from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { TranslateService } from '@ngx-translate/core';
import {
  BatchDetailResponse,
  BatchService,
} from '../../../batch/data-providers/batch.service';
import { Batch } from '../../../batch/models/batch.model';
import { MatSnackBar } from '@angular/material/snack-bar';
import { onlyWhitespaceValidator } from 'src/app/global/components/custom-validation/no-white-space-validator';
import { SubscriptionBase } from '../../../global/utils/subscription-base';
@Component({
  selector: 'app-batch-details-edit',
  templateUrl: './batch-details-edit.component.html',
  styleUrls: ['./batch-details-edit.component.scss'],
})
export class BatchDetailsEditComponent
  extends SubscriptionBase
  implements OnDestroy, OnInit
{
  public classDetailsEditForm: UntypedFormGroup = new UntypedFormGroup({});

  public showError?: boolean;

  public data?: Batch;

  public errorMessage?: string;

  public loader?: boolean;

  public locationId: number = 1;

  constructor(
    private readonly snackBar: MatSnackBar,
    public createService: BatchService,
    private readonly translate: TranslateService,
    @Inject(MAT_DIALOG_DATA) public readonly batchDetails: Batch,
    private matDialogRef: MatDialogRef<BatchDetailsEditComponent>,
  ) {
    super();
  }

  public ngOnInit(): void {
    this.prepareForm();
  }

  private prepareForm(): void {
    this.classDetailsEditForm = new UntypedFormGroup({
      title: new UntypedFormControl(this.batchDetails?.title ?? '', [
        Validators.required,
        onlyWhitespaceValidator,
        Validators.maxLength(50),
      ]),
      description: new UntypedFormControl(this.batchDetails.description ?? ''),
      maxCapacity: new UntypedFormControl(this.batchDetails.maxCapacity ?? '', [
        Validators.required,
        this.chekingWithPreviousValue(),
        Validators.pattern(/^[1-9][0-9]*$/),
      ]),
    });
  }

  public get editFormCnt() {
    return this.classDetailsEditForm.controls;
  }

  public updateBatch() {
    this.loader = true;
    const editData: Batch = this.classDetailsEditForm.value;
    // const batchId = this.data?.toString()?? '';
    if (this.batchDetails.id) {
      this.dataSubs.push(
        this.createService
          .updateBatchDetails(editData, this.batchDetails.id)
          .subscribe({
            next: (response: BatchDetailResponse) => {
              if (response.success && response.responseData) {
                this.matDialogRef.close(true);
                this.snackBar.open(
                  this.translate.instant('BATCHES.BATCH_DETAILS_UPDATED'),
                  this.translate.instant('GLOBAL.ok'),
                  { duration: 5000 },
                );
              } else {
                this.showError = true;
                this.errorMessage = response.message;
                this.snackBar.open(
                  this.translate.instant('GLOBAL.ERROR'),
                  this.translate.instant('GLOBAL.ok'),
                  { duration: 5000 },
                );
              }
              this.loader = false;
            },
          }),
      );
    }
  }

  public getErrorMessage(control: AbstractControl, fieldLabel: string): void {
    if (control.errors && control.errors.required) {
      return this.translate.instant('FORM_VALIDATIONS.REQUIRED', {
        name: fieldLabel,
      });
    }
    if (control?.errors && control?.errors?.pattern) {
      return this.translate.instant('FORM_VALIDATIONS.INVALID_STUDENT_COUNT');
    } else if (control.errors && control.errors.whitespace) {
      return this.translate.instant('FORM_VALIDATIONS.LEADING_WHITE_SPACES');
    } else if (control.errors && control.errors.noNegativeNumbers) {
      return this.translate.instant('FORM_VALIDATIONS.NO_NEGATIVE_NUMBERS');
    } else if (control.errors && control.errors.maxlength) {
      return this.translate.instant('VALIDATIONS.MAX_LENGTH_TITLE', {
        title: fieldLabel,
        maxLength: control?.errors?.maxlength?.requiredLength,
      });
    }
    return;
  }

  chekingWithPreviousValue() {
    return (control: AbstractControl): { [key: string]: any } | null => {
      if (!this.batchDetails?.maxCapacity) {
        return null;
      }
      if (control.value < this.batchDetails?.maxCapacity) {
        return { lessValue: true };
      }
      return null;
    };
  }

  public get updateEnable() {
    if (this.classDetailsEditForm.valid && this.classDetailsEditForm.dirty) {
      return true;
    } else {
      return false;
    }
  }

  ngOnDestroy(): void {
    this.clearDataSubs();
  }
}
