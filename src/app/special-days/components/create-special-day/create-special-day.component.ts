import { Component, Inject, OnDestroy } from '@angular/core';
import {
  UntypedFormControl,
  UntypedFormGroup,
  Validators,
} from '@angular/forms';
import { MatSlideToggleChange } from '@angular/material/slide-toggle';
import { SessionService } from 'src/app/global/services/session-service/session.service';
import {
  SpecialDay,
  SpecialDayData,
  UpdateSpecialDay,
} from '../../models/special-day.model';
import {
  SpecialDayResponse,
  SpecialDayService,
} from '../../data-providers/special-days.service';
import { MatSnackBar } from '@angular/material/snack-bar';
import {
  MAT_DIALOG_DATA,
  MatDialog,
  MatDialogRef,
} from '@angular/material/dialog';
import { TranslateService } from '@ngx-translate/core';
import {
  ConflictClassErrors,
  ConflictClassList,
  DaySelection,
  FormStatus,
  SpecialInfo,
} from '../../models/special-day.constant';
import { ConflictClass } from '../../models/conflicts-classes';
import { MatTableDataSource } from '@angular/material/table';
import { SubscriptionBase } from 'src/app/global/utils/subscription-base';
import { BatchAction } from 'src/app/batch/models/batch-constant';
import { CancelBatchconfirmationComponent } from 'src/app/batch/components/cancel-batchconfirmation/cancel-batchconfirmation.component';
import { dateRangeValidator } from '../../models/custom-validations';
interface Holiday {
  value: string;
  key: string;
}
@Component({
  selector: 'app-create-special-day',
  templateUrl: './create-special-day.component.html',
  styleUrls: ['./create-special-day.component.scss'],
})
export class CreateSpecialDayComponent
  extends SubscriptionBase
  implements OnDestroy
{
  public daytype: string[] = ['Single day', 'Multiple days'];

  public holidays: Holiday[] = [
    { key: 'Public Holiday', value: 'public' },
    { key: 'National Holiday', value: 'national' },
    { key: 'Federal Holiday', value: 'federal' },
  ];

  public specialDayForm!: UntypedFormGroup;

  public multipleDays: boolean = false;

  public allLocations: boolean = false;

  public locationId!: number;

  public minDate!: Date;

  public maxDate!: Date;

  public loader?: boolean;

  public specialDayData!: SpecialDay;

  public readonlyData: boolean = false;

  public status = FormStatus;

  public conflictClasses?: ConflictClass[];

  public conflictBatches?: ConflictClass[];

  public conflictErrors = ConflictClassErrors;

  public dataSource: MatTableDataSource<ConflictClass> =
    new MatTableDataSource<ConflictClass>();

  public selectDay = DaySelection;

  public specialInfo = SpecialInfo;

  public BatchCancel = BatchAction;

  constructor(
    private readonly sessionService: SessionService,
    private readonly specialDayService: SpecialDayService,
    private snackBar: MatSnackBar,
    private matDialogRef: MatDialogRef<CreateSpecialDayComponent>,
    private translate: TranslateService,
    @Inject(MAT_DIALOG_DATA) public readonly specialDay: SpecialDayData,
    private matDialog: MatDialog,
  ) {
    super();
  }

  public displayedColumns: string[] = [
    'title',
    'session',
    'timings',
    'instructor',
    'actions',
  ];

  ngOnInit(): void {
    if (this.specialDay.formStatus === this.status.CREATE) {
      this.prepareForm();
      this.minDate = new Date();
      this.maxDate = new Date();
      this.maxDate.setDate(this.maxDate.getDate() + 1);
    }

    if (this.specialDay.formStatus === this.status.UPDATE) {
      this.getSpecialDay();
    }

    const controls = ['startDate', 'endDate'];
    controls.forEach((controlName) => {
      const control = this.specialDayForm.get(controlName);
      control?.valueChanges.subscribe({
        next: () => {
          this.checkingControls();
        },
      });
    });
  }

  public prepareForm() {
    this.specialDayForm = new UntypedFormGroup({
      title: new UntypedFormControl(this.specialDayData?.title ?? '', [
        Validators.required,
        Validators.pattern(/^[^\d]+$/),
        Validators.maxLength(100),
      ]),
      dayType: new UntypedFormControl('', [Validators.required]),
      holidayType: new UntypedFormControl(
        this.specialDayData?.holidayType ?? '',
        [Validators.required],
      ),
      startDate: new UntypedFormControl(this.specialDayData?.startDate ?? '', [
        Validators.required,
        dateRangeValidator,
      ]),
      endDate: new UntypedFormControl(this.specialDayData?.endDate ?? ''),
    });
  }

  public checkingControls() {
    if (
      this.specialDayForm.controls?.startDate?.valid &&
      ((this.specialDayForm.controls?.endDate?.valid && this.multipleDays) ||
        !this.multipleDays)
    ) {
      this.getConflictClasses();
      this.getConflictBatches();
    }
  }

  public register() {
    if (this.specialDay.formStatus === this.status.UPDATE) {
      this.updateSpecialDay();
    } else {
      this.createSpecialDay();
    }
  }

  public updateSpecialDay() {
    const specialDay: SpecialDay = this.specialDayForm.value;
    const data: UpdateSpecialDay = {
      title: specialDay?.title,
    };
    this.loader = true;
    this.dataSubs.push(
      this.specialDayService
        .updateSpecialDay(this.specialDay.specialDayId, data)
        .subscribe({
          next: (response: SpecialDayResponse) => {
            if (response.success) {
              this.matDialogRef.close(true);
              this.snackBar.open(
                this.translate.instant(
                  'SPECIALDAY.SPECIALDAY_UPDATED_SUCESSFULLY',
                ),
                this.translate.instant('OK'),
                {
                  duration: 5000,
                },
              );
            } else {
              this.matDialogRef.close(false);
              this.snackBar.open(
                this.translate.instant(
                  'SPECIALDAY.ERROR_WHILE_UPDATING_SPECIALDAY',
                ),
                this.translate.instant('OK'),
                {
                  duration: 5000,
                },
              );
            }
            this.loader = false;
          },
          error: (err) => {
            console.log(err);
          },
        }),
    );
  }

  public createSpecialDay() {
    if (this.conflictClasses?.length) {
      this.matDialog.open(CancelBatchconfirmationComponent, {
        width: '500px',
        panelClass: ['customConformationPopup'],
        disableClose: true,
        data: { action: BatchAction.CONFLICT_CLASS },
      });
    } else {
      const specialDay = this.specialDayForm.value;
      const data = SpecialDay.bindData(specialDay, this.allLocations);
      this.dataSubs.push(
        this.specialDayService.createSpecialDay(data).subscribe((response) => {
          if (response.success) {
            this.matDialogRef.close(true);
            this.snackBar.open(
              this.translate.instant(
                'SPECIALDAY.SPECIALDAY_CREATE_SUCESSFULLY',
              ),
              this.translate.instant('OK'),
              {
                duration: 5000,
              },
            );
          } else {
            this.matDialogRef.close(false);
            this.snackBar.open(
              this.translate.instant(
                'SPECIALDAY.ERROR_WHILE_CREATING_SPECIALDAY',
              ),
              this.translate.instant('OK'),
              {
                duration: 5000,
              },
            );
          }
        }),
      );
    }
  }

  public getConflictBatches() {
    let formDate = this.specialDayForm.get('startDate')?.value;
    let endDate = this.specialDayForm.get('endDate')?.value;
    let postBody = ConflictClassList.BindForm(
      this.allLocations,
      formDate,
      endDate,
    );
    this.dataSubs.push(
      this.specialDayService
        .getConflictsBatches(postBody)
        .subscribe((response) => {
          if (response.success && response.responseData) {
            this.conflictBatches = response.responseData;
          } else {
            this.conflictBatches = [];
          }
          this.loader = false;
        }),
    );
  }

  public getConflictClasses(batchId?: number) {
    this.loader = true;
    const formDate = this.specialDayForm.get('startDate')?.value;
    const endDate = this.specialDayForm.get('endDate')?.value;
    const postBody = ConflictClassList.BindForm(
      this.allLocations,
      formDate,
      endDate,
      batchId,
    );
    this.dataSubs.push(
      this.specialDayService
        .getConflictsClasses(postBody)
        .subscribe((response) => {
          if (response.success && response.responseData) {
            this.dataSource = new MatTableDataSource<ConflictClass>(
              response.responseData,
            );
            this.conflictClasses = response.responseData;
          } else {
            this.dataSource = new MatTableDataSource();
            this.conflictClasses = [];
          }

          this.loader = false;
        }),
    );
  }

  private openSnackBar(message: string) {
    this.snackBar.open(
      this.translate.instant(`SPECIALDAY.ERROR.${message}`),
      this.translate.instant('OK'),
      {
        duration: 5000,
      },
    );
  }

  public toggleSlide(event: MatSlideToggleChange) {
    this.allLocations = event.checked;
    this.getConflictBatches();
    this.getConflictClasses();
  }

  public dayTypeChange(): void {
    const dayTypeValue = this.specialDayForm.get('dayType')?.value;

    this.multipleDays = dayTypeValue === this.selectDay.MULTIPLE_DAYS;

    if (this.multipleDays) {
      this.specialDayForm
        .get('endDate')
        ?.setValidators([Validators.required, dateRangeValidator]);
    } else {
      this.specialDayForm.get('endDate')?.clearValidators();
      this.specialDayForm.get('endDate')?.setValue('');
    }

    this.specialDayForm.get('endDate')?.updateValueAndValidity();
  }

  public isFormVisible(): boolean {
    if (
      this.specialDay.formStatus === this.status.UPDATE &&
      this.specialDayData
    )
      return true;
    else if (this.specialDay.formStatus === this.status.CREATE) {
      return true;
    } else {
      return false;
    }
  }

  public getSpecialDay() {
    this.loader = true;
    this.dataSubs.push(
      this.specialDayService
        .getSpecialDay(this.specialDay.specialDayId)
        .subscribe({
          next: (res: SpecialDayResponse) => {
            if (res.success && res.specialDay) {
              this.specialDayData = res.specialDay;
              this.minDate = this.specialDayData.startDate;
              this.maxDate = this.specialDayData.endDate;
              this.prepareForm();
              this.readonlyData = true;
              if (
                this.specialDayData.startDate === this.specialDayData.endDate
              ) {
                this.specialDayForm.controls.dayType.setValue('Single day');
              } else if (
                this.specialDayData.startDate !== this.specialDayData.endDate
              ) {
                this.specialDayForm.controls.dayType.setValue('Multiple days');
                this.multipleDays = true;
              }
            } else {
              this.snackBar.open(
                this.translate.instant('GLOBAL.ERROR'),
                this.translate.instant('GLOBAL.ok'),
                { duration: 5000 },
              );
            }
            this.loader = false;
          },
          error: (e) => {
            console.log(e);
            throw e;
          },
        }),
    );
  }

  public get disableButton() {
    if (this.specialDay?.formStatus === this.status.UPDATE) {
      return this.specialDayForm.dirty;
    } else if (this.multipleDays) {
      return this.specialDayForm.valid;
    } else {
      const controls = ['startDate', 'holidayType', 'title'];
      const isValid = controls.every((value) => {
        return this.specialDayForm.get(value)?.valid;
      });
      return isValid;
    }
  }

  public cancelSession(action: string, element: ConflictClass): void {
    const dialog = this.matDialog.open(CancelBatchconfirmationComponent, {
      width: '500px',
      panelClass: ['customConformationPopup'],
      disableClose: true,
      data: {
        action: action,
        batchId: element.classId,
        batchTitle: element.batchName,
      },
    });

    this.dataSubs.push(
      dialog.afterClosed().subscribe((value) => {
        if (value) {
          this.getConflictBatches();
          this.getConflictClasses();
        }
      }),
    );
  }

  ngOnDestroy(): void {
    this.clearDataSubs();
  }
}
