import { Component, Inject, OnDestroy } from '@angular/core';
import {
  AbstractControl,
  UntypedFormControl,
  UntypedFormGroup,
  ValidatorFn,
  Validators,
} from '@angular/forms';
import {
  MAT_DIALOG_DATA,
  MatDialog,
  MatDialogRef,
} from '@angular/material/dialog';
import { TranslateService } from '@ngx-translate/core';
import { Batch } from '../../models/batch.model';
import {
  BatchDetailResponse,
  BatchService,
} from '../../data-providers/batch.service';
import { TermInput } from 'src/app/term/models/term-constants';
import { MatRadioChange } from '@angular/material/radio';
import { MatSnackBar } from '@angular/material/snack-bar';
import {
  BatchAction,
  CreateBatchError,
  EditFrequencyErrors,
  RecurrenceEnd,
  RecurrenceType,
} from '../../models/batch-constant';
import {
  CreateFrequency,
  FrequencyError,
  UpdateFrequency,
} from '../../models/update-frequency';
import { DatePipe } from '@angular/common';
import { EditConfirmationComponent } from 'src/app/global/components/edit-confirmation/edit-confirmation.component';
import { SubscriptionBase } from '../../../global/utils/subscription-base';
import {
  TermListResponse,
  TermService,
} from 'src/app/term/data-providers/term.service';
import { Term } from 'src/app/term/models/term.model';
import { MaxOccurenceErr } from '../schedule-details/schedule-details.component';
import { timeValidator } from 'src/app/global/components/custom-validation/time-validator';

@Component({
  selector: 'app-batch-frequency-edit',
  templateUrl: './batch-frequency-edit.component.html',
  styleUrls: ['./batch-frequency-edit.component.scss'],
})
export class BatchFrequencyEditComponent
  extends SubscriptionBase
  implements OnDestroy
{
  public classFrequencyForm: UntypedFormGroup = new UntypedFormGroup({});

  public occurence = RecurrenceEnd;

  public recurrencesType = RecurrenceType;

  public loader?: boolean;

  public recurringData?: CreateFrequency;

  public slotEndDate?: Date;

  public slotFirstDate?: Date;

  public recurrenceType: TermInput[] = [
    { id: 1, name: RecurrenceType.DAYS },
    { id: 2, name: RecurrenceType.WEEKS },
  ];

  public recurrenceEndsData: TermInput[] = [
    { id: 1, name: RecurrenceEnd.END_OF_DAY },
    { id: 2, name: RecurrenceEnd.OCCURENCE_BEFORE_ENDS },
  ];

  public occurrrences: TermInput[] = [
    { id: 1, name: '1 Occurrences' },
    { id: 2, name: '2 Occurrences' },
    { id: 3, name: '3 Occurrences' },
    { id: 4, name: '4 Occurrences' },
    { id: 5, name: '5 Occurrences' },
    { id: 6, name: '6 Occurrences' },
    { id: 7, name: '7 Occurrences' },
    { id: 8, name: '8 Occurrences' },
    { id: 9, name: '9 Occurrences' },
    { id: 10, name: '10 Occurrences' },
    { id: 11, name: '11 Occurrences' },
    { id: 12, name: '12 Occurrences' },
    { id: 13, name: '13 Occurrences' },
    { id: 14, name: '14 Occurrences' },
    { id: 15, name: '13 Occurrences' },
  ];

  public minDate?: Date;

  public enableWeekRecurrence: boolean = false;

  public enableRecuurence: boolean = false;

  public enableOccurrence: boolean = false;

  public showError?: boolean;

  public errorMessage?: string;

  public override: boolean = false;

  public selectedRecurrence?: string;

  public isButtonEnabled?: boolean;

  public locationId = 1;

  public editEndTime?: string | null;

  public editRecurringFromTime?: string | null;

  public termDetails?: Term;

  public recurringOccurrrences?: boolean;

  public editRecurringEndTime?: string | null;

  public selectedDay?: number[];

  public maxOccurenceError: boolean = false;

  public createBatchError = CreateBatchError;

  public batchActions = BatchAction;

  constructor(
    private readonly snackBar: MatSnackBar,
    private readonly translate: TranslateService,
    public createService: BatchService,
    private readonly termService: TermService,
    @Inject(MAT_DIALOG_DATA) public readonly batchDetails: Batch,
    private datePipe: DatePipe,
    private matDialog: MatDialogRef<BatchFrequencyEditComponent>,
    private readonly dialog: MatDialog,
  ) {
    super();
  }

  public ngOnInit(): void {
    //this.classFrequencyForm?.controls['recurring']?.setValue(false);
    this.minDate = new Date();
    this.prepareForm();
    if (this.batchDetails?.recurringPattern?.frequency === 2) {
      this.enableWeekRecurrence = true;
    }
    if (this.batchDetails?.recurringPattern?.endDate) {
      this.enableRecuurence = true;
      this.selectedRecurrence = RecurrenceEnd.END_OF_DAY;
    }
    if (this.batchDetails?.recurringPattern?.endAfterOccurrences) {
      this.enableOccurrence = true;
      this.selectedRecurrence = RecurrenceEnd.OCCURENCE_BEFORE_ENDS;
    }
    this.getTerms();
    if (this.batchDetails?.recurring) this.toggleFunction();
  }

  private prepareForm(): void {
    this.classFrequencyForm = new UntypedFormGroup({
      recurring: new UntypedFormControl(this.batchDetails?.recurring),
      from: new UntypedFormControl(this.batchDetails?.from ?? '', [
        Validators.required,
        this.dateRangeValidator(),
      ]),
      override: new UntypedFormControl(false),
      to: new UntypedFormControl(this.batchDetails?.to ?? '', [
        Validators.required,
        this.dateRangeValidator(),
      ]),
      RecurringFrom: new UntypedFormControl(
        this.batchDetails?.recurringPattern?.from ?? '',
      ),
      RecurringTo: new UntypedFormControl(
        this.batchDetails?.recurringPattern?.to ?? '',
      ),
      interval: new UntypedFormControl(
        this.batchDetails?.recurringPattern?.interval
          ? Number(this.batchDetails?.recurringPattern?.interval)
          : '',
      ),
      neverEnd: new UntypedFormControl(
        this.batchDetails?.recurringPattern?.neverEnd ?? '',
      ),
      frequency: new UntypedFormControl(
        this.batchDetails?.recurringPattern?.frequency ?? '',
      ),
      endDate: new UntypedFormControl(
        this.batchDetails?.recurringPattern?.endDate ?? '',
      ),
      startTime: new UntypedFormControl(
        this.formatTime(this.batchDetails?.from) ?? '',
        [Validators.required, timeValidator],
      ),
      endTime: new UntypedFormControl(
        this.formatTime(this.batchDetails?.to) ?? '',
        [Validators.required, timeValidator],
      ),
      //  recurrenceEnds: new UntypedFormControl(''),
      repeatEvery: new UntypedFormControl(
        this.batchDetails?.recurringPattern?.repeatEvery ?? '',
      ),
      repeatOn: new UntypedFormControl(
        this.batchDetails?.recurringPattern?.repeatOn ?? '',
      ),
      endAfterOccurrences: new UntypedFormControl(
        this.batchDetails?.recurringPattern?.endAfterOccurrences ?? '',
      ),
    });
  }

  formatTime(time: Date | undefined): string | null {
    return this.datePipe.transform(time, 'hh:mm a') || null;
  }

  public getErrorMessage(
    control: AbstractControl,
    fieldLabel: string,
    fieldLabel2?: string,
    afterBefore?: string,
  ): void {
    if (control.errors && control.errors.required) {
      return this.translate.instant('FORM_VALIDATIONS.REQUIRED', {
        name: fieldLabel,
      });
    } else if (control.errors && control.errors.timeInvalid) {
      return this.translate.instant('VALIDATIONS.END_TIME', {
        time1: fieldLabel,
        time2: fieldLabel2,
        range: afterBefore,
      });
    } else if (control?.errors && control?.errors?.dateRange) {
      return this.translate.instant('FORM_VALIDATIONS.DATERANGE', {
        name: fieldLabel,
        compareDate: fieldLabel2,
        timeline: afterBefore,
      });
    } else if (control.errors && control.errors.timeSame) {
      return this.translate.instant('VALIDATIONS.TIME_SAME');
    } else if (control.errors && control.errors.min) {
      return this.translate.instant('VALIDATIONS.NEGATIVE_VALUE', {
        title: fieldLabel,
      });
    } else {
      return this.translate.instant('VALIDATIONS.STARTDATE_INVALID');
    }
  }

  public onRecurrenceSelection(event: number) {
    if (event === 2) {
      this.enableWeekRecurrence = true;
      this.classFrequencyForm
        .get('repeatOn')
        ?.setValidators([Validators.required]);
      this.classFrequencyForm.get('repeatOn')?.updateValueAndValidity();
      this.classFrequencyForm.get('endAfterOccurrences')?.setValue('');
      this.classFrequencyForm.get('endDate')?.setValue('');
    } else {
      this.enableWeekRecurrence = false;
      this.classFrequencyForm.get('repeatOn')?.clearValidators();
      this.classFrequencyForm.get('repeatOn')?.updateValueAndValidity();
    }
  }

  public onCheckBoxSelect(event: number[]): void {
    this.isButtonEnabled = true;
    this.classFrequencyForm.get('repeatOn')?.patchValue(event);
    this.selectedDay = event;
  }

  public onRadioButtonChange(event: MatRadioChange): void {
    this.selectedRecurrence = event.value;
    if (event.value === RecurrenceEnd.END_OF_DAY) {
      this.selectedRecurrence = RecurrenceEnd.END_OF_DAY;
      this.enableRecuurence = true;
      this.classFrequencyForm
        .get('endDate')
        ?.setValidators([Validators.required]);
      this.maxOccurenceError = false;
      this.errorMessage = '';
      this.classFrequencyForm.get('endDate')?.updateValueAndValidity();
    } else {
      this.enableRecuurence = false;
      this.classFrequencyForm.get('endDate')?.clearValidators();
      this.classFrequencyForm.get('endDate')?.updateValueAndValidity();
      this.classFrequencyForm.get('endDate')?.setValue('');
    }
    if (event.value === RecurrenceEnd.OCCURENCE_BEFORE_ENDS) {
      this.selectedRecurrence = RecurrenceEnd.OCCURENCE_BEFORE_ENDS;
      this.enableOccurrence = true;
      // this.classFrequencyForm
      //   .get('endAfterOccureences')
      //   ?.setValidators([Validators.required]);
      // this.classFrequencyForm
      //   .get('endAfterOccureences')
      //   ?.updateValueAndValidity();
      this.classFrequencyForm
        .get('endAfterOccurrences')
        ?.setValidators([Validators.required, Validators.min(1)]);
      this.maxOccurenceError = false;
      this.errorMessage = '';
      this.classFrequencyForm
        .get('endAfterOccurrences')
        ?.updateValueAndValidity();
    } else {
      this.enableOccurrence = false;
      this.classFrequencyForm.get('endAfterOccurrences')?.clearValidators();
      this.classFrequencyForm
        .get('endAfterOccurrences')
        ?.updateValueAndValidity();
      this.classFrequencyForm.get('endAfterOccurrences')?.setValue('');
      // this.classFrequencyForm.get('endAfterOccurrences')?.clearValidators();
      // this.classFrequencyForm
      //   .get('endAfterOccureences')
      //   ?.updateValueAndValidity();
    }
  }

  public toggleFunction() {
    if (this.classFrequencyForm.controls.recurring.value === true) {
      this.classFrequencyForm
        .get('frequency')
        ?.setValidators([Validators.required]);
      this.classFrequencyForm.get('frequency')?.updateValueAndValidity();
      this.classFrequencyForm
        .get('repeatEvery')
        ?.setValidators([Validators.required, Validators.min(1)]);
      this.classFrequencyForm.get('frequency')?.updateValueAndValidity();

      this.classFrequencyForm
        .get('endDate')
        ?.setValidators([Validators.required]);
      this.classFrequencyForm.get('endDate')?.updateValueAndValidity();

      this.classFrequencyForm
        .get('endAfterOccureences')
        ?.setValidators([Validators.required, Validators.min(1)]);
      this.classFrequencyForm
        .get('endAfterOccureences')
        ?.updateValueAndValidity();
    } else {
      this.classFrequencyForm.get('frequency')?.clearValidators();
      this.classFrequencyForm.get('frequency')?.updateValueAndValidity();

      this.classFrequencyForm.get('endDate')?.clearValidators();
      this.classFrequencyForm.get('endDate')?.updateValueAndValidity();

      this.classFrequencyForm.get('endAfterOccureences')?.clearValidators();
      this.classFrequencyForm
        .get('endAfterOccureences')
        ?.updateValueAndValidity();
    }
  }

  public checkFrequencyEligibility() {
    const editData: Batch = this.classFrequencyForm?.value;
    const editFromTime = this.changeTimeCombineWithDate(
      this.convertTo24HourFormat(
        this.classFrequencyForm.get('startTime')?.value,
      ),
      this.classFrequencyForm.get('from')?.value,
    );
    if (this.classFrequencyForm.get('recurring')?.value) {
      this.editRecurringFromTime = this.changeTimeCombineWithDate(
        this.convertTo24HourFormat(
          this.classFrequencyForm.get('startTime')?.value,
        ),
        this.classFrequencyForm.get('from')?.value,
      );
      this.editRecurringEndTime = this.changeTimeCombineWithDate(
        this.convertTo24HourFormat(
          this.classFrequencyForm.get('endTime')?.value,
        ),
        this.classFrequencyForm.get('from')?.value,
      );
    } else {
      this.editEndTime = this.changeTimeCombineWithDate(
        this.convertTo24HourFormat(
          this.classFrequencyForm.get('endTime')?.value,
        ),
        this.classFrequencyForm.get('to')?.value,
      );
    }
    if (editFromTime && this.editEndTime) {
      const formData = UpdateFrequency.BindForm(
        editData,
        editFromTime,
        this.editEndTime,
        this.editRecurringFromTime ? this.editRecurringFromTime : '',
        this.enableRecuurence,
        this.enableOccurrence,
        this.editRecurringEndTime !== null ? this.editRecurringEndTime : '',
      );
      const batchId = this.batchDetails.id ?? 0;
      this.loader = true;
      this.dataSubs.push(
        this.createService
          .updateFrequencyEligibility(formData, batchId)
          .subscribe({
            next: (response) => {
              if (response?.success) {
                this.editFrequencyEligibility();
              } else {
                this.errorMessage = response?.message;
                if (this.errorMessage === FrequencyError.FRQCONFLICT) {
                  const confirmation = this.dialog.open(
                    EditConfirmationComponent,
                    {
                      width: '500px',
                      panelClass: ['custommodal'],
                      disableClose: true,
                      data: this.translate.instant(
                        'BATCHES.ERROR.FREQUENCY_CONFLICT',
                      ),
                    },
                  );
                  this.dataSubs.push(
                    confirmation.afterClosed().subscribe((result) => {
                      if (result) {
                        this.classFrequencyForm
                          .get('override')
                          ?.patchValue(true);
                        this.editFrequencyEligibility();
                      }
                    }),
                  );
                } else {
                  this.snackBar.open(
                    this.translate.instant('GLOBAL.SOMETHING_WENT_WRONG'),
                    this.translate.instant('GLOBAL.ok'),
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

  editFrequencyEligibility() {
    const editData: Batch = this.classFrequencyForm?.value;
    const editFromTime = this.changeTimeCombineWithDate(
      this.convertTo24HourFormat(
        this.classFrequencyForm.get('startTime')?.value,
      ),
      this.classFrequencyForm.get('from')?.value,
    );
    if (this.classFrequencyForm.get('recurring')?.value) {
      this.editRecurringFromTime = this.changeTimeCombineWithDate(
        this.convertTo24HourFormat(
          this.classFrequencyForm.get('startTime')?.value,
        ),
        this.classFrequencyForm.get('from')?.value,
      );
      this.editRecurringEndTime = this.changeTimeCombineWithDate(
        this.convertTo24HourFormat(
          this.classFrequencyForm.get('endTime')?.value,
        ),
        this.classFrequencyForm.get('from')?.value,
      );
    } else {
      this.editEndTime = this.changeTimeCombineWithDate(
        this.convertTo24HourFormat(
          this.classFrequencyForm.get('endTime')?.value,
        ),
        this.classFrequencyForm.get('to')?.value,
      );
    }
    if (editFromTime && this.editEndTime) {
      const formData = UpdateFrequency.BindForm(
        editData,
        editFromTime,
        this.editEndTime,
        this.editRecurringFromTime ? this.editRecurringFromTime : '',
        this.enableRecuurence,
        this.enableOccurrence,
        this.editRecurringEndTime !== null ? this.editRecurringEndTime : '',
      );
      const batchId = this.batchDetails.id ?? 0;
      this.dataSubs.push(
        this.createService.updateFrequency(formData, batchId).subscribe({
          next: (response: BatchDetailResponse) => {
            if (response?.success) {
              this.matDialog.close(true);
              this.snackBar.open(
                this.translate.instant('BATCHES.FREQUENCY_UPDATED'),
                this.translate.instant('GLOBAL.ok'),
                { duration: 5000 },
              );
            } else {
              this.showError = true;
              switch (response?.message) {
                case EditFrequencyErrors.CONST_ERROR_CAN_NOT_UPDATE_PUBLISHED_BATCH_FREQUENCY:
                  this.errorMessage = this.translate.instant(
                    'BATCHES.FREQUENCY_ERRORS.cannot_update_published_batch_frequency',
                  );
                  break;
                case EditFrequencyErrors.CONST_ERROR_BATCH_ID_REQUIRED:
                  this.errorMessage = this.translate.instant(
                    'BATCHES.FREQUENCY_ERRORS.error_batch_id_required',
                  );
                  break;
                case EditFrequencyErrors.CONST_ERROR_BATCH_NOT_VALID:
                  this.errorMessage = this.translate.instant(
                    'BATCHES.FREQUENCY_ERRORS.batch_id_not_valid',
                  );
                  break;
                case EditFrequencyErrors.CONST_ERROR_LOCATIONID_NOT_VALID:
                  this.errorMessage = this.translate.instant(
                    'BATCHES.FREQUENCY_ERRORS.error_locationId_not_valid',
                  );
                  break;
                case EditFrequencyErrors.CONST_ERROR_OVERRIDE_FALSE_SCHEDULE_CONFLICT:
                  this.errorMessage = this.translate.instant(
                    'BATCHES.FREQUENCY_ERRORS.error_existing_published_batch_schedule_conflict',
                  );
                  break;
                case EditFrequencyErrors.CONST_ERROR_END_DATE_CONFLICT:
                  this.errorMessage = this.translate.instant(
                    'BATCHES.FREQUENCY_ERRORS.error_recurrence_end_date_conflict',
                  );
                  break;
                case EditFrequencyErrors.CONST_ERROR_BATCH_START_DATE_NOT_VALID:
                  this.errorMessage = this.translate.instant(
                    'BATCHES.FREQUENCY_ERRORS.error_batch_start_date_not_valid',
                  );
                  break;
                case EditFrequencyErrors.CONST_ERROR_BATCH_END_DATE_NOT_VALID:
                  this.errorMessage = this.translate.instant(
                    'BATCHES.FREQUENCY_ERRORS.error_batch_end_date_not_valid',
                  );
                  break;
                case EditFrequencyErrors.CONST_ERROR_BATCH_OCCURRENCES_HAS_EXCEEDED:
                  this.errorMessage = this.translate.instant(
                    'BATCHES.FREQUENCY_ERRORS.error_batch_occurences_exceeded',
                  );
                  break;
                case EditFrequencyErrors.CONST_ERROR_UNABLE_TO_UPDATE_BATCH_FREQUENCY:
                  this.errorMessage = this.translate.instant(
                    'BATCHES.FREQUENCY_ERRORS.error_unable_to_update_batch_frequency',
                  );
                  break;
                default:
                  this.errorMessage = this.translate.instant('GLOBAL.ERROR');
              }

              if (this.errorMessage) {
                this.snackBar.open(
                  this.errorMessage,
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

  private getTerms() {
    this.loader = true;
    this.dataSubs.push(
      this.termService.getTerms().subscribe({
        next: (res: TermListResponse) => {
          if (res?.success) {
            if (res?.terms) {
              this.termDetails = res?.terms.find(
                (values) => values.id === this.batchDetails?.term?.id,
              );
            }
          }
          this.loader = false;
        },
      }),
    );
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

  changeTimeCombineWithDate(
    newTime: string,
    originalDate: Date,
  ): string | null {
    let date = new Date(originalDate);
    const [hoursStr, minutesStr] = newTime.split(/[:\s]+/);
    const hours = parseInt(hoursStr);
    const minutes = parseInt(minutesStr);
    date.setHours(hours);
    date.setMinutes(minutes);
    if (date instanceof Date && !isNaN(date.getTime())) {
      let formattedDate = this.datePipe.transform(
        date,
        'yyyy-MM-ddTHH:mm:ss.SSSZ',
      );
      // Use formattedDate as needed
      return formattedDate;
    }
    return null;
  }

  dateRangeValidator(): ValidatorFn {
    return (control: AbstractControl): { [key: string]: any } | null => {
      const fromDate = control.parent?.get('from')?.value;
      let toDate: any;
      if (this.classFrequencyForm?.get('recurring')?.value === true) {
        toDate = control.parent?.get('endDate')?.value;
      } else {
        toDate = control.parent?.get('to')?.value;
      }

      if (!fromDate || !toDate) {
        return null;
      }
      const parsedFromDate = new Date(fromDate);
      const parsedToDate = new Date(toDate);

      if (parsedFromDate >= parsedToDate) {
        return { dateRange: true };
      } else {
        if (
          control.parent?.get('from')?.invalid ||
          control.parent?.get('to')?.invalid
        ) {
          control.parent?.get('from')?.setErrors(null);
          control.parent?.get('to')?.setErrors(null);
        }
      }
      return null;
    };
  }

  convertTo24HourFormat(timeString: string): string {
    const [time, period] = timeString.split(' ');
    let [hours, minutes] = time.split(':');
    let hour = parseInt(hours, 10);
    if (period === 'PM' && hour < 12) {
      hour += 12;
    } else if (period === 'AM' && hour === 12) {
      hour = 0;
    }
    return `${hour.toString().padStart(2, '0')}:${minutes}`;
  }

  public get updateEnable() {
    if (this.classFrequencyForm?.controls.recurring?.value === true) {
      const controlNames = [
        'from',
        'repeatEvery',
        'startTime',
        'endTime',
        'frequency',
      ];
      const isFormValid = () =>
        controlNames.every(
          (controlName) => this.classFrequencyForm.get(controlName)?.valid,
        );

      this.recurringOccurrrences =
        this.classFrequencyForm.controls?.endDate?.value ||
        this.classFrequencyForm.controls?.endAfterOccurrences?.value > 0;
      if (isFormValid()) {
        if (
          (this.classFrequencyForm.controls?.frequency?.value === 2 &&
            this.classFrequencyForm.controls?.repeatOn?.value[0] !==
              undefined) ||
          this.classFrequencyForm.controls?.frequency?.value === 1
        ) {
          this.schedulePreview();
          return true;
        }
        return false;
      }
      return false;
    } else {
      const controlNames = ['from', 'startTime', 'endTime', 'to'];
      const isFormValidAndDirty = () =>
        controlNames.every(
          (controlName) => this.classFrequencyForm.get(controlName)?.valid,
        );
      this.recurringOccurrrences = true;
      if (isFormValidAndDirty()) {
        this.schedulePreview();
        return true;
      }
    }
    return false;
  }

  public schedulePreview() {
    const editData: Batch = this.classFrequencyForm?.value;
    const editFromTime = this.changeTimeCombineWithDate(
      this.convertTo24HourFormat(
        this.classFrequencyForm.get('startTime')?.value,
      ),
      this.classFrequencyForm.get('from')?.value,
    );
    if (this.classFrequencyForm.get('recurring')?.value) {
      this.editEndTime = this.changeTimeCombineWithDate(
        this.convertTo24HourFormat(
          this.classFrequencyForm.get('endTime')?.value,
        ),
        this.classFrequencyForm.get('from')?.value,
      );
      this.editRecurringEndTime = this.changeTimeCombineWithDate(
        this.convertTo24HourFormat(
          this.classFrequencyForm.get('endTime')?.value,
        ),
        this.classFrequencyForm.get('endDate')?.value,
      );
    } else {
      this.editEndTime = this.changeTimeCombineWithDate(
        this.convertTo24HourFormat(
          this.classFrequencyForm.get('endTime')?.value,
        ),
        this.classFrequencyForm.get('to')?.value,
      );
    }
    if (editFromTime && this.editEndTime) {
      this.recurringData = CreateFrequency.BindForm(
        editData,
        editFromTime,
        this.editEndTime,
        this.enableRecuurence,
        this.enableOccurrence,
        this.editRecurringEndTime !== null ? this.editRecurringEndTime : '',
      );
    }
  }

  get recurringValue() {
    return this.classFrequencyForm?.controls?.recurring?.value;
  }

  get initialDate() {
    const fromDate = this.classFrequencyForm?.get('from')?.value;
    return fromDate instanceof Date
      ? fromDate.toLocaleDateString('en-US', {
          month: 'short',
          day: '2-digit',
          year: 'numeric',
        })
      : '';
  }

  public onInputKeyDown(event: KeyboardEvent): void {
    if (
      !event.ctrlKey &&
      !event.metaKey &&
      !event.altKey &&
      !event.shiftKey &&
      ![37, 38, 39, 40, 9].includes(event.keyCode) // Arrow keys and Tab key
    ) {
      event.preventDefault();
    }
  }

  public getMaxOccurenceErr(event: MaxOccurenceErr) {
    this.maxOccurenceError = event?.maxOccurenceError;
    this.errorMessage = event?.errMsg;
  }

  ngOnDestroy(): void {
    this.clearDataSubs();
  }
}
