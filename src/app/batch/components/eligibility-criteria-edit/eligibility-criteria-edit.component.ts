import { Component, Inject, OnDestroy } from '@angular/core';
import {
  FormArray,
  UntypedFormArray,
  UntypedFormControl,
  UntypedFormGroup,
  Validators,
} from '@angular/forms';
import {
  MAT_DIALOG_DATA,
  MatDialog,
  MatDialogRef,
} from '@angular/material/dialog';
import {
  BatchInput,
  CriteriaMode,
  EligibilityError,
  Status,
  UpdateEligibility,
} from '../../models/batch-constant';
import { Batch } from '../../models/batch.model';
import { MatSnackBar } from '@angular/material/snack-bar';
import {
  BatchDetailResponse,
  BatchService,
} from '../../data-providers/batch.service';
import { TranslateService } from '@ngx-translate/core';
import { EditConfirmationComponent } from 'src/app/global/components/edit-confirmation/edit-confirmation.component';
import { SubscriptionBase } from 'src/app/global/utils/subscription-base';
import { Gender } from '../batch-form/batch-form.component';
import {
  compareOperatorValidator,
  noDuplicateValuesValidator,
} from '../../models/custom-form-validator';

@Component({
  selector: 'app-eligibility-criteria-edit',
  templateUrl: './eligibility-criteria-edit.component.html',
  styleUrls: ['./eligibility-criteria-edit.component.scss'],
})
export class EligibilityCriteriaEditComponent
  extends SubscriptionBase
  implements OnDestroy
{
  public eligibilityCriteriaForm: UntypedFormGroup = new UntypedFormGroup({});

  public criteriaModes = CriteriaMode;

  public status = Status;

  public showError?: boolean;

  public enableAge?: boolean = false;

  public loader?: boolean;

  public errorMessage?: string;

  public override: boolean = false;

  public data?: Batch;

  public isButtonEnable: boolean = false;

  public locationId: number = 1;

  public criteriaModeData: BatchInput[] = [
    { key: 'age', name: CriteriaMode.AGE },
    { key: 'gender', name: CriteriaMode.GENDER },
  ];

  public ageData: BatchInput[] = [
    { key: 'less_than', name: 'Less Than' },
    { key: 'equals', name: 'Equals to' },
    { key: 'greater_than', name: 'Greater Than' },
  ];

  public genders: Gender[] = [
    { value: 'Male', label: 'male' },
    { value: 'Female', label: 'female' },
  ];

  public controlType: string = 'text';

  public genderData: BatchInput[] = [{ key: 'equals', name: 'Equals to' }];

  constructor(
    private readonly snackBar: MatSnackBar,
    public createService: BatchService,
    private readonly translate: TranslateService,
    @Inject(MAT_DIALOG_DATA) public readonly batchDetails: Batch,
    private matDialogRef: MatDialogRef<EligibilityCriteriaEditComponent>,
    private readonly dialog: MatDialog,
  ) {
    super();
  }

  public ngOnInit() {
    this.prepareForm();
  }

  private prepareForm(): void {
    if (this.batchDetails?.eligibilityCriteria) {
      const formControls = this.batchDetails?.eligibilityCriteria.map(
        (criteria) => {
          return new UntypedFormGroup({
            key: new UntypedFormControl(criteria.key ?? '', [
              Validators.required,
            ]),
            compareOperator: new UntypedFormControl(
              criteria.compareOperator ?? '',
              [Validators.required],
            ),
            value: new UntypedFormControl(criteria.value ?? '', [
              Validators.required,
            ]),
            enableAge: new UntypedFormControl(!isNaN(Number(criteria.value))),
          });
        },
      );

      const formArray = new UntypedFormArray(formControls, [
        noDuplicateValuesValidator,
        compareOperatorValidator,
      ]);
      this.eligibilityCriteriaForm.addControl('eligibilityCriteria', formArray);
    }
  }

  get eligibilityArray() {
    return this.eligibilityCriteriaForm?.get(
      'eligibilityCriteria',
    ) as FormArray;
  }

  detectCriteria(i: number) {
    const criteriaModeControl = this.eligibilityArray.at(i)?.get('key');
    if (criteriaModeControl) {
      const criteriaModes = criteriaModeControl.value;
      const formGroup = this.eligibilityArray.at(i) as UntypedFormGroup;
      if (criteriaModes === CriteriaMode.AGE.toLowerCase()) {
        formGroup.get('enableAge')?.setValue(true);
        //this.enableAge=true
        this.controlType = 'number';
        formGroup.get('value')?.setValue('');
        formGroup.get('value')?.setValidators([Validators.required]);
        formGroup.get('value')?.updateValueAndValidity();
      } else if (criteriaModes === CriteriaMode.GENDER.toLowerCase()) {
        formGroup.get('enableAge')?.setValue(false);
        //this.enableAge=false
        this.controlType = 'text';
        formGroup
          .get('value')
          ?.setValidators([
            Validators.required,
            Validators.pattern('[a-zA-Z ]*'),
          ]);
        formGroup.get('value')?.updateValueAndValidity();
      }
      this.eligibilityCriteriaForm.updateValueAndValidity();
    }
  }

  addCriteria(): void {
    this.eligibilityArray.push(
      new UntypedFormGroup(
        {
          key: new UntypedFormControl('', [Validators.required]),
          compareOperator: new UntypedFormControl('', [Validators.required]),
          value: new UntypedFormControl('', [Validators.required]),
          enableAge: new UntypedFormControl(true),
        },
        [noDuplicateValuesValidator, compareOperatorValidator],
      ),
    );
    this.isButtonEnable = false;
  }

  public criteriaDisableCondition(): boolean {
    if (this.eligibilityArray.length === 1) {
      return true;
    }
    return false;
  }

  public deleteCriteria(i: number): void {
    if (!this.criteriaDisableCondition()) {
      this.eligibilityArray.removeAt(i);
      this.isButtonEnable = true;
    }
  }

  updateEligibilityCheck() {
    const editData: Batch = this.eligibilityCriteriaForm?.value;
    const formData = UpdateEligibility.BindForm(editData, this.override);
    if (this.batchDetails.id) {
      this.loader = true;
      this.dataSubs.push(
        this.createService
          .updateEligibilityCheck(formData, this.batchDetails.id)
          .subscribe({
            next: (response: BatchDetailResponse) => {
              if (response.success && response.responseData) {
                this.updateEligibilityCriteria();
              } else {
                this.errorMessage = response.message;
                if (
                  this.errorMessage === EligibilityError.ENROLLEMENT_CONFLICT
                ) {
                  const confirmation = this.dialog.open(
                    EditConfirmationComponent,
                    {
                      width: '500px',
                      panelClass: ['customConformationPopup'],
                      disableClose: true,
                      data: this.translate.instant(
                        'BATCHES.ERROR.ENROLLMENTS_CONFLICT',
                      ),
                    },
                  );
                  this.dataSubs.push(
                    confirmation.afterClosed().subscribe((result) => {
                      if (result) {
                        this.override = true;
                        this.updateEligibilityCriteria();
                      }
                    }),
                  );
                } else if (
                  this.errorMessage === EligibilityError.BATCH_NOT_FOUND
                ) {
                  this.openSnackBar(this.errorMessage);
                } else {
                  this.snackBar.open(
                    this.translate.instant('GLOBAL.SOMETHING_WENT_WRONG'),
                    this.translate.instant('OK'),
                    {
                      duration: 5000,
                    },
                  );
                }
              }
              this.loader = false;
            },
          }),
      );
    }
  }

  updateEligibilityCriteria() {
    const editData: Batch = this.eligibilityCriteriaForm?.value;
    const formData = UpdateEligibility.BindForm(editData, this.override);
    if (this.batchDetails?.id) {
      this.dataSubs.push(
        this.createService
          .updateEligibilityCriteria(formData, this.batchDetails.id)
          .subscribe({
            next: (response: BatchDetailResponse) => {
              if (response.success && response.responseData) {
                this.matDialogRef.close(true);
                this.snackBar.open(
                  this.translate.instant(
                    'BATCHES.ELIGIBILITY_CRITERIA_UPDATED',
                  ),
                  this.translate.instant('GLOBAL.ok'),
                  { duration: 5000 },
                );
              } else {
                this.showError = true;
                this.errorMessage = response.message;
                if (
                  this.errorMessage === EligibilityError.ENROLLEMENT_CONFLICT
                ) {
                  this.openSnackBar(this.errorMessage);
                } else if (
                  this.errorMessage === EligibilityError.BATCH_NOT_FOUND
                ) {
                  this.openSnackBar(this.errorMessage);
                } else {
                  this.snackBar.open(
                    this.translate.instant('GLOBAL.SOMETHING_WENT_WRONG'),
                    this.translate.instant('OK'),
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

  private openSnackBar(message: string) {
    this.snackBar.open(
      this.translate.instant(`GLOBAL.${message}`),
      this.translate.instant('OK'),
      {
        duration: 5000,
      },
    );
  }

  public get updateEnable() {
    if (
      (this.eligibilityCriteriaForm.valid &&
        this.eligibilityCriteriaForm.dirty) ||
      this.isButtonEnable
    ) {
      return true;
    } else {
      return false;
    }
  }

  ngOnDestroy(): void {
    this.clearDataSubs();
  }
}
