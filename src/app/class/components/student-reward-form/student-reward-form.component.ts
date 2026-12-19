import { Component, Inject } from '@angular/core';
import {
  AbstractControl,
  UntypedFormControl,
  UntypedFormGroup,
  Validators,
} from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { MatRadioChange } from '@angular/material/radio';
import { MatSnackBar } from '@angular/material/snack-bar';
import { TranslateService } from '@ngx-translate/core';
import {
  BatchService,
  PostBatchDetailsResponse,
  ReasonsTypeResponse,
} from 'src/app/batch/data-providers/batch.service';
import { BatchAction } from 'src/app/batch/models/batch-constant';
import { RefundType } from 'src/app/batch/models/batch-constants';
import { Reasons } from 'src/app/batch/models/reasons';
import { SubscriptionBase } from 'src/app/global/utils/subscription-base';
import {
  ClassAttendanceForBatchResponse,
  ClassService,
} from '../../services/class.service';
import { StudentsBatches } from '../../models/student.model';
import { AddReward } from '../../models/add-reward';
import { RewardDetails } from '../../models/reward';
import { MatTableDataSource } from '@angular/material/table';
import { ClassAttendance } from '../../models/class-attendance';
import { onlyWhitespaceValidator } from 'src/app/global/components/custom-validation/no-white-space-validator';

export interface PostBatchDetails {
  batchId: number;
  noOfClasses: number;
  classIds: number[];
}

export interface BatchDetails {
  batchId: number;
  batchTitle: string;
}

export interface StudentDetails {
  studentId: string;
  studentDisplayName: string;
}
export interface SelectedClassDates {
  fromDate: Date;
  endDate: Date;
}

@Component({
  selector: 'app-student-reward-form',
  templateUrl: './student-reward-form.component.html',
  styleUrls: ['./student-reward-form.component.scss'],
})
export class StudentRewardFormComponent extends SubscriptionBase {
  public rewardForm: UntypedFormGroup = new UntypedFormGroup({});

  public refund = RefundType;

  public loader?: boolean;

  public BatchCancel = BatchAction;

  public action = BatchAction.ADMIN_REWARD;

  public reasons?: Reasons[];

  public errorMessage?: string;

  public showError!: boolean;

  public studentBatches?: StudentsBatches[];

  public enableReasonField: boolean = false;

  public rewardDetail!: RewardDetails;

  public dataSource!: MatTableDataSource<ClassAttendance>;

  public classAttendance!: ClassAttendance[];

  public selectedClassIds!: number[];

  public selectedClassDates: SelectedClassDates[] = [];

  public batchTitle!: string;

  public displayClasses: boolean = true;

  public checkBoxChecked: boolean = false;

  public batchId!: number;

  public previousBatchId!: number;

  public reasonTitle!: string;

  public displayedColumns = ['date', 'timing', 'status'];

  constructor(
    @Inject(MAT_DIALOG_DATA) public data: StudentDetails,
    private readonly translate: TranslateService,
    private readonly batchService: BatchService,
    private readonly classService: ClassService,
    private matSnackBar: MatSnackBar,
    private dialogRef: MatDialogRef<StudentRewardFormComponent>,
  ) {
    super();
  }

  ngOnInit() {
    //this.getReasons();
    this.prepareForm();
    this.getBatches(this.data.studentId);
  }

  private prepareForm(): void {
    this.rewardForm = new UntypedFormGroup({
      rewardReasonId: new UntypedFormControl('', [Validators.required]),
      reason: new UntypedFormControl('', []),
      applicableBatches: new UntypedFormControl([], [Validators.required]),
      selectedClassIds: new UntypedFormControl([], [Validators.required]),
      classCount: new UntypedFormControl('', [
        Validators.required,
        Validators.pattern('^[1-9][0-9]*$'),
      ]),
    });
  }

  public selectedTag(event: String[]): void {
    this.rewardForm.get('tags')?.patchValue(event);
  }

  public getBatches(id: string): void {
    this.loader = true;
    this.dataSubs.push(
      this.classService.getStudentBatches(id, 'true').subscribe((response) => {
        if (response?.success && response?.responseData) {
          this.displayClasses = true;
          this.studentBatches = response?.responseData;
        } else {
          this.errorMessage = response?.message;
        }
        this.loader = false;
      }),
    );
  }

  public getReasons() {
    this.loader = true;
    this.dataSubs.push(
      this.batchService.getReasonsType(this.action).subscribe({
        next: (response: ReasonsTypeResponse) => {
          if (response?.success) {
            this.reasons = response?.responseData;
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

  public get detailsEnable() {
    const controlNames = ['applicableBatches', 'selectedClassIds'];
    const isFormValid = () =>
      controlNames.every(
        (controlName) => this.rewardForm.get(controlName)?.valid,
      );
    if (isFormValid() && this.displayClasses && this.checkBoxChecked) {
      return true;
    } else {
      return false;
    }
  }

  public get reasonEnable() {
    if (this.enableReasonField && this.rewardForm.controls?.reason.valid) {
      return true;
    } else if (
      !this.enableReasonField &&
      this.rewardForm.controls?.rewardReasonId.valid
    ) {
      return true;
    } else {
      return false;
    }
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
      return this.translate.instant('FORM_VALIDATIONS.PATTERN', {
        name: fieldLabel,
      });
    }
    return;
  }

  public onRadioChange(event: MatRadioChange) {
    const reasonObject = this.reasons?.find(
      (reason) => reason.id === event.value,
    );
    if (reasonObject?.reason) this.reasonTitle = reasonObject?.reason;

    if (event.value === this.refund.FORM_OTHERS) {
      this.enableReasonField = true;
      this.rewardForm.controls?.reason.setValidators([
        Validators.required,
        onlyWhitespaceValidator,
      ]);
      this.rewardForm.controls?.reason.updateValueAndValidity();
    } else {
      this.enableReasonField = false;
      this.rewardForm.controls?.reason.clearValidators();
      this.rewardForm.controls?.reason.updateValueAndValidity();
    }
  }

  public addReward() {
    this.loader = true;
    if (this.rewardDetail?.totalReward) {
      const postBody = AddReward.BindForm(
        this.rewardForm.value,
        this.rewardDetail?.totalReward,
        this.batchId,
      );
      this.dataSubs.push(
        this.batchService.postReward(postBody, this.data.studentId).subscribe({
          next: (res) => {
            if (res.success) {
              this.matSnackBar.open(
                this.translate.instant('REWARD.REWARD_CREATED'),
                this.translate.instant('GLOBAL.ok'),
                { duration: 5000 },
              );
            } else {
              this.showError = true;
              this.errorMessage = res.message;
              this.matSnackBar.open(
                this.translate.instant('GLOBAL.ERROR'),
                this.translate.instant('GLOBAL.ok'),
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
  }

  public onBatchChange(batch: BatchDetails) {
    this.batchTitle = batch?.batchTitle;
    this.batchId = batch?.batchId;
    if (this.previousBatchId !== this.batchId) {
      this.previousBatchId = this.batchId;
      this.checkBoxChecked = false;

      this.dataSubs.push(
        this.classService
          .getStudentAttendanceForBatch(this.data?.studentId, batch?.batchId)
          .subscribe({
            next: (res: ClassAttendanceForBatchResponse) => {
              if (res?.success) {
                this.displayClasses = false;
                if (res?.responseData) {
                  this.displayClasses = true;
                  this.classAttendance = res?.responseData;
                  this.dataSource = new MatTableDataSource(res?.responseData);
                } else {
                  this.displayClasses = false;
                }
              } else {
                this.matSnackBar.open(
                  this.translate.instant('GLOBAL.ERROR'),
                  this.translate.instant('OK'),
                  { duration: 5000 },
                );
                this.errorMessage = res?.message;
              }
            },
            error(err) {
              console.log(err);
            },
          }),
      );
    }
  }

  public postBatchDetails() {
    this.loader = true;
    const postBody: PostBatchDetails = {
      batchId: this.rewardForm?.controls?.applicableBatches.value,
      noOfClasses: this.selectedClassIds?.length,
      classIds: this.selectedClassIds,
    };
    this.dataSubs.push(
      this.batchService
        .postBatchDetails(this.data.studentId, postBody)
        .subscribe({
          next: (res: PostBatchDetailsResponse) => {
            if (res?.success && res?.data) {
              this.rewardDetail = res?.data;
              this.showError = false;
            } else {
              this.showError = true;
              this.matSnackBar.open(
                this.translate.instant('GLOBAL.ERROR'),
                this.translate.instant('OK'),
                { duration: 5000 },
              );
            }
            this.loader = false;
          },
        }),
    );
  }

  public onCheckboxChange(element: ClassAttendance, isChecked: boolean) {
    this.selectedClassIds = this.rewardForm.get('selectedClassIds')
      ?.value as number[];

    if (isChecked) {
      this.checkBoxChecked = true;
      this.selectedClassIds.push(element?.classId);
      this.selectedClassDates.push({
        fromDate: element.fromDate,
        endDate: element.endDate,
      });
    } else {
      this.checkBoxChecked = false;
      const index = this.selectedClassIds.indexOf(element.classId);
      if (index !== -1) {
        this.selectedClassIds.splice(index, 1);
        this.selectedClassDates = this.selectedClassDates.filter(
          (dateRange) =>
            dateRange.fromDate !== element.fromDate ||
            dateRange.endDate !== element.endDate,
        );
      }
    }
    this.rewardForm.get('selectedClassIds')?.setValue(this.selectedClassIds);
  }

  public onStepChange(event: number) {
    if (event === 2) {
      this.postBatchDetails();
    } else if (event === 1) {
      this.getReasons();
    }
  }

  setRewardReason() {
    if (this.enableReasonField) {
      this.reasonTitle = this.rewardForm.controls.reason.value;
    }
  }

  ngOnDestroy(): void {
    this.clearDataSubs();
  }
}
