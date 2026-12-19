import { Component, Inject, OnDestroy, OnInit } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import {
  AbstractControl,
  UntypedFormControl,
  UntypedFormGroup,
  Validators,
} from '@angular/forms';
import { Batch } from '../../models/batch.model';
import { TranslateService } from '@ngx-translate/core';
import {
  BatchFeeResponse,
  BatchService,
} from '../../data-providers/batch.service';
import { MatSnackBar } from '@angular/material/snack-bar';
import { SubscriptionBase } from '../../../global/utils/subscription-base';

@Component({
  selector: 'app-base-price-edit',
  templateUrl: './base-price-edit.component.html',
  styleUrls: ['./base-price-edit.component.scss'],
})
export class BasePriceEditComponent
  extends SubscriptionBase
  implements OnDestroy, OnInit
{
  public batchFeeForm!: UntypedFormGroup;

  public errorMessage?: string;

  public showError?: boolean;

  public locationId: number = 1;

  public loader?: boolean;

  constructor(
    @Inject(MAT_DIALOG_DATA) public batchDetails: Batch,
    private readonly translate: TranslateService,
    private readonly batchService: BatchService,
    private readonly matDialogRef: MatDialogRef<BasePriceEditComponent>,
    private readonly snackbar: MatSnackBar,
  ) {
    super();
  }

  ngOnInit(): void {
    this.prepareForm();
  }

  prepareForm() {
    this.batchFeeForm = new UntypedFormGroup({
      feePerClass: new UntypedFormControl(
        this.batchDetails?.feePerSession?.substring(1) ?? '',
        [Validators.required, Validators.pattern(/^\d+(\.\d+)?$/)],
      ),
    });
  }

  public updateBatchFee() {
    if (this.batchDetails.id) {
      this.loader = true;
      const batchFeeValue = this.batchFeeForm.get('feePerClass')?.value;
      const numericValue = parseFloat(batchFeeValue.replace(/\$/g, ''));
      this.dataSubs.push(
        this.batchService
          .updateBatchFee(this.batchDetails.id, numericValue)
          .subscribe({
            next: (response: BatchFeeResponse) => {
              if (response.success) {
                this.matDialogRef.close(true);
                this.snackbar.open(
                  this.translate.instant('BATCHES.BASE_PRICE_UPDATED'),
                  this.translate.instant('GLOBAL.ok'),
                  {
                    duration: 5000,
                  },
                );
              } else {
                this.showError = true;
                this.errorMessage = response.message;
                this.snackbar.open(
                  this.translate.instant('GLOBAL.ERROR'),
                  this.translate.instant('GLOBAL.ok'),
                  {
                    duration: 5000,
                  },
                );
              }
              this.loader = false;
            },
          }),
      );
    }
  }

  public getErrorMessage(control: AbstractControl, fieldLabel: string) {
    if (control.errors && control.errors.required) {
      return this.translate.instant('FORM_VALIDATIONS.REQUIRED', {
        name: fieldLabel,
      });
    }
    if (control.errors && control.errors.pattern) {
      return this.translate.instant('FORM_VALIDATIONS.INVALID_BASE_PRICE');
    }
  }

  public get updateEnable() {
    if (this.batchFeeForm.valid && this.batchFeeForm.dirty) {
      return true;
    } else {
      return false;
    }
  }

  ngOnDestroy(): void {
    this.clearDataSubs();
  }
}
