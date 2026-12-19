import { Component, Inject, OnDestroy } from '@angular/core';
import {
  AbstractControl,
  UntypedFormControl,
  UntypedFormGroup,
  ValidationErrors,
  ValidatorFn,
  Validators,
} from '@angular/forms';
import { MAT_DIALOG_DATA } from '@angular/material/dialog';
import { TranslateService } from '@ngx-translate/core';
import {
  BatchDetailResponse,
  BatchService,
} from '../../data-providers/batch.service';
import { TermInput } from 'src/app/term/models/term-constants';
import { Batch } from '../../models/batch.model';
import { MatSnackBar } from '@angular/material/snack-bar';
import { SubscriptionBase } from 'src/app/global/utils/subscription-base';

@Component({
  selector: 'app-batch-rules',
  templateUrl: './batch-rules.component.html',
  styleUrls: ['./batch-rules.component.scss'],
})
export class BatchRulesComponent extends SubscriptionBase implements OnDestroy {
  public classRulesForm: UntypedFormGroup = new UntypedFormGroup({});

  public showError?: boolean;

  public errorMessage?: string;

  public qualifiers: TermInput[] = [
    { id: 1, name: 'Male' },
    { id: 2, name: 'Female' },
    { id: 3, name: 'Transgender' },
  ];

  constructor(
    private readonly snackBar: MatSnackBar,
    private readonly translate: TranslateService,
    public createService: BatchService,
    @Inject(MAT_DIALOG_DATA) public readonly data: Batch,
  ) {
    super();
  }

  public ngOnInit(): void {
    this.prepareForm();
  }

  private prepareForm(): void {
    this.classRulesForm = new UntypedFormGroup({
      minAge: new UntypedFormControl(
        this.data && this.data.minAge ? this.data.minAge : '',
        [Validators.required],
      ),
      maxAge: new UntypedFormControl(
        this.data && this.data.maxAge ? this.data.maxAge : '',
        [Validators.required],
      ),
      gender: new UntypedFormControl(
        this.data && this.data.gender ? this.data.gender : '',
      ),
    });
  }

  public getErrorMessage(control: AbstractControl, fieldLabel: string): void {
    if (control.errors && control.errors.required) {
      return this.translate.instant('FORM_VALIDATIONS.REQUIRED', {
        name: fieldLabel,
      });
    } else if (control.errors && control.errors.minlength) {
      return this.translate.instant('VALIDATIONS.MIN_LENGTH_TITLE', {
        minLength: control.errors.minlength.requiredLength,
      });
    } else if (control.errors && control.errors.min) {
      return this.translate.instant('VALIDATIONS.MIN_VALUE_CURRENCY', {
        minimumValue: control.errors.min.min,
      });
    } else if (control.errors && control.errors.pattern) {
      return this.translate.instant('FORM_VALIDATION.PATTERN', {
        name: fieldLabel,
      });
    } else if (control.errors && control.errors.ageInvalid) {
      return this.translate.instant('VALIDATIONS.AGE');
    }

    return;
  }

  public editRules(): void {
    const editData = this.classRulesForm.value;
    const batchId = this.data?.id?.toString() ?? '';
    this.dataSubs.push(
      this.createService.editBatchRule(editData, batchId).subscribe({
        next: (response: BatchDetailResponse) => {
          if (response.success && response.responseData) {
            this.snackBar.open(
              this.translate.instant('BATCHES.RULE_UPDATED'),
              this.translate.instant('GLOBAL.ok'),
              { duration: 5000 },
            );
          } else {
            this.showError = true;
            this.errorMessage = response.message;
          }
        },
      }),
    );
  }

  ageValidator(): ValidatorFn {
    return (control: AbstractControl): ValidationErrors | null => {
      const minAge = control.get('minAge')?.value;
      const maxAge = control.get('maxAge')?.value;

      if (minAge && maxAge) {
        if (maxAge < minAge) {
          return { ageInvalid: true };
        } else {
          // control.root.get('minAge')?.clearValidators();
          // control.root.get('minAge')?.updateValueAndValidity()

          return null;
        }
      } else {
        return null;
      }

      // if(minAge=='' && maxAge ==='' )
      // {
      //   return null
      // }else{
      //   if(maxAge<minAge)
      //   {
      //     return {ageInvalid:true}
      //   }
      // }
      // return null;
    };
  }

  onAgeChange() {
    const startAge = this.classRulesForm.get('minAge')?.value;
    const endAge = this.classRulesForm.get('maxAge')?.value;

    if (startAge && endAge && startAge < endAge) {
      this.classRulesForm.get('minAge')?.clearValidators();
      this.classRulesForm.get('minAge')?.updateValueAndValidity();
      this.classRulesForm.get('maxAge')?.clearValidators();
      this.classRulesForm.get('maxAge')?.updateValueAndValidity();
    } else {
      this.classRulesForm
        .get('minAge')
        ?.setValidators([Validators.required, this.ageValidator()]);
      this.classRulesForm.get('minAge')?.updateValueAndValidity();
      this.classRulesForm
        .get('maxAge')
        ?.setValidators([Validators.required, this.ageValidator()]);
      this.classRulesForm.get('maxAge')?.updateValueAndValidity();
    }
  }

  public get updateEnable() {
    if (this.classRulesForm.valid && this.classRulesForm.dirty) {
      return true;
    } else {
      return false;
    }
  }

  ngOnDestroy(): void {
    this.clearDataSubs();
  }
}
