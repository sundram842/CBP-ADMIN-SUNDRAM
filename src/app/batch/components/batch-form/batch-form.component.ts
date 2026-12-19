import {
  AfterViewInit,
  ChangeDetectorRef,
  Component,
  ElementRef,
  Inject,
  OnDestroy,
  ViewChild,
} from '@angular/core';
import {
  AbstractControl,
  FormArray,
  UntypedFormArray,
  UntypedFormControl,
  UntypedFormGroup,
  ValidationErrors,
  ValidatorFn,
  Validators,
} from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { MatStep, MatStepper } from '@angular/material/stepper';
import { TranslateService } from '@ngx-translate/core';
import { MatRadioChange } from '@angular/material/radio';
import { CodeInput, TermInput } from 'src/app/term/models/term-constants';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MatTableDataSource } from '@angular/material/table';
import { DatePipe, TitleCasePipe } from '@angular/common';
import { Batch, Instructors } from '../../models/batch.model';
import {
  RecurrenceEnd,
  RecurrenceType,
  DiscountMode,
  CriteriaMode,
  CreateBatch,
  BatchInput,
  BatchForm,
  CreateBatchError,
  FormLabel,
} from '../../models/batch-constant';
import {
  BatchService,
  CreateClassResponse,
  BatchListResponse,
  BatchDetailResponse,
} from '../../data-providers/batch.service';
import { SubscriptionBase } from '../../../global/utils/subscription-base';
import { onlyWhitespaceValidator } from 'src/app/global/components/custom-validation/no-white-space-validator';
import { CreateFrequency } from '../../models/update-frequency';
import { StepperSelectionEvent } from '@angular/cdk/stepper';
import { Term } from 'src/app/term/models/term.model';
import {
  compareOperatorValidator,
  noDuplicateValuesValidator,
} from '../../models/custom-form-validator';
import { MaxOccurenceErr } from '../schedule-details/schedule-details.component';
import { timeValidator } from 'src/app/global/components/custom-validation/time-validator';
import { convert12HourTo24Hour } from '../../models/12HourTo24HourFormat';

export interface Gender {
  value: string;
  label: string;
}
@Component({
  selector: 'app-batch-form',
  templateUrl: './batch-form.component.html',
  styleUrls: ['./batch-form.component.scss'],
})
export class BatchFormComponent
  extends SubscriptionBase
  implements OnDestroy, AfterViewInit
{
  public age: boolean = false;

  public occurence = RecurrenceEnd;

  public recurrencesType = RecurrenceType;

  public discountData = DiscountMode;

  public criteriaModes = CriteriaMode;

  public createBatchError = CreateBatchError;

  private formLabel = FormLabel;

  public weekPreference: boolean = false;

  public enablePrice: boolean = false;

  public classValue?: number;

  public codeChanged?: boolean;

  public textVerified?: boolean;

  // public codeChanged?:boolean;
  // public textVerified?:boolean;
  public dataSource?: MatTableDataSource<Batch>;

  public classesList?: MatTableDataSource<Batch>;

  // dollar:boolean=false
  // percentage:boolean=false
  public batchCode?: string;

  public visible: boolean = true;

  public dollarVisible: boolean = false;

  public fromDate?: string;

  public toDate?: string;

  public pageState: string = 'create';

  public showError?: boolean;

  public errorMessage?: string;

  @ViewChild('scrollMe') myScrollContainer?: ElementRef;

  public batch?: string;

  public batchTitle?: string;

  @ViewChild('stepper') private stepper?: MatStepper;

  public summaryData?: Batch;

  public header: string = 'New Class';

  @ViewChild('batchTypeStep')
  private batchTypeStep?: MatStep;

  @ViewChild('classDeatailStep')
  private classDeatailStep?: MatStep;

  @ViewChild('frequencyStep')
  private frequencyStep!: MatStep;

  @ViewChild('discountStep')
  private discountStep?: MatStep;

  @ViewChild('summaryStep')
  private summaryStep?: MatStep;

  public classForm: UntypedFormGroup = new UntypedFormGroup({});

  public discountEffect: TermInput[] = [
    { id: 1, name: 'Entire Package' },
    { id: 2, name: 'Individual Session' },
  ];

  public DurationData: TermInput[] = [
    { id: 1, name: '3 Months' },
    { id: 2, name: '12 Months' },
  ];

  public discountModeData: TermInput[] = [
    { id: 1, name: DiscountMode.PERCENTAGE },
    { id: 2, name: DiscountMode.FLAT },
  ];

  public instructorData?: Instructors[];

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

  public genderData: BatchInput[] = [{ key: 'equals', name: 'Equals to' }];

  public recurrenceType: TermInput[] = [
    { id: 1, name: RecurrenceType.DAYS },
    { id: 2, name: RecurrenceType.WEEKS },
  ];

  public recurrenceEnds: TermInput[] = [
    { id: 1, name: RecurrenceEnd.END_OF_DAY },
    { id: 2, name: RecurrenceEnd.OCCURENCE_BEFORE_ENDS },
  ];

  public enableWeekRecurrence: boolean = false;

  public enableRecuurence: boolean = false;

  public enableOccurrence: boolean = false;

  public applicapableBatchesList?: Batch[];

  public recurrenceEndsData: TermInput[] = [
    { id: 1, name: RecurrenceEnd.END_OF_DAY },
    { id: 2, name: RecurrenceEnd.OCCURENCE_BEFORE_ENDS },
  ];

  public occurrrences: TermInput[] = [
    { id: 1, name: '1 Occurrences' },
    { id: 2, name: '2 Occurrences' },
    { id: 3, name: '3 Occurrences' },
    { id: 4, name: '4 Occurrences' },
  ];

  public gender = [
    { id: 1, name: 'Male' },
    { id: 2, name: 'Female' },
    { id: 3, name: 'Transgender' },
    { id: 4, name: 'Gender neutral' },
    { id: 5, name: 'Non-Binary' },
    { id: 6, name: 'Agender' },
    { id: 7, name: 'Pangender' },
    { id: 8, name: 'Genderqueer' },
    { id: 9, name: 'Two-Spirit' },
    { id: 10, name: 'Third Gender' },
    { id: 11, name: 'Prefer not to Say' },
    { id: 12, name: 'Other' },
  ];

  public minDate?: Date;

  public to?: Date;

  public enableAge: boolean = false;

  public value?: string;

  public criteriaMode?: string;

  public compareOperator?: string;

  public editEndTime?: string | null;

  public batches?: string;

  public controlType: string = 'text';

  public loader?: boolean;

  public batchDetails?: Batch;

  public selectedRecurrence?: string;

  public recurringData?: CreateFrequency;

  public instructor?: Instructors;

  public termDetails?: Term;

  public slotEndDate?: Date;

  public slotFirstDate?: Date;

  public recurringOccurrrences?: boolean;

  public termId?: number;

  public editDateTime?: string | null;

  public maxOccurenceError: boolean = false;

  public errMsg?: string;

  public selectedDay?: number[];

  public occurenceMinValueError: boolean = false;

  public selectedIndex?: number;

  public totalNoOfOccurrences?: number = 0;

  public viewDate: Date = new Date();

  constructor(
    private readonly snackBar: MatSnackBar,
    private readonly classService: BatchService,
    private readonly translate: TranslateService,
    private dialogRef: MatDialogRef<BatchFormComponent>,
    private _changeDetectorRef: ChangeDetectorRef,
    @Inject(MAT_DIALOG_DATA) public receiveData: BatchForm,
    private datePipe: DatePipe,
    private readonly batchService: BatchService,
    private titlecasePipe: TitleCasePipe,
  ) {
    super();
  }

  public ngOnInit(): void {
    this.classService.loaderState.subscribe((state: boolean) => {
      this.loader = state;
    });
    // this.toogleBtn()
    this.minDate = new Date();
    // this.applicapableBatches();
    this.getInstructorsList();
    if (this.receiveData && this.receiveData?.data?.title) {
      this.batchTitle = this.receiveData?.data?.title;
    }
    if (this.receiveData?.batchId) {
      this.getBatchDetails(this.receiveData?.batchId);
    }
    this.prepareForm();
  }

  // public applicapableBatches() {
  //   this.dataSubs.push(
  //     this.batchService.getApplicapableBatches().subscribe({
  //       next: (res) => {
  //         if (res.success && res.responseData) {
  //           this.applicapableBatchesList = res.responseData;
  //         }
  //       },
  //     }),
  //   );
  // }

  public getInstructorsList() {
    this.dataSubs.push(
      this.classService.getInstructorsList().subscribe({
        next: (res) => {
          if (res?.success) {
            this.instructorData = res?.responseData;
          } else {
            this.instructorData = [];
          }
        },
      }),
    );
  }

  private getInstructors() {
    const instructorId = this.classForm.get('instructor')?.value;
    this.instructor = this.instructorData?.find(
      (data) => data.id === instructorId,
    );
  }

  ngAfterViewInit() {
    if (this.receiveData?.data?.id) {
      this.onBatchTypeSelect(this.receiveData.data);
      this.termId = this.receiveData.data?.id;
    }
  }

  public getBatchDetails(id: number) {
    this.loader = true;
    this.dataSubs.push(
      this.batchService
        .getBatchDetails(id)
        .subscribe((res: BatchDetailResponse) => {
          if (res?.success && res?.responseData) {
            this.batchDetails = res?.responseData;
            this.prepareForm();
            this.classForm.markAllAsTouched();
            this.classForm.markAsPristine();
            if (this.batchDetails?.recurring) {
              this.toogleBtn();
            }
            this.EnableRecurrencesAndOccurrences();
          } else {
            this.showError = true;
            this.errorMessage = res?.message;
          }
          this.loader = false;
        }),
    );
  }

  public EnableRecurrencesAndOccurrences() {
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
  }

  public onRecurrenceSelection(event: number) {
    if (event === 2) {
      this.enableWeekRecurrence = true;
      this.classForm.get('repeatOn')?.setValidators([Validators.required]);
      this.classForm.get('repeatOn')?.updateValueAndValidity();
      this.classForm.get('endAfterOccurrences')?.setValue('');
      this.classForm.get('endDate')?.setValue('');
    } else {
      this.enableWeekRecurrence = false;
      this.classForm.get('repeatOn')?.clearValidators();
      this.classForm.get('repeatOn')?.updateValueAndValidity();
    }
  }

  // dollarEnable(event:any){
  //   if(event==="Flat"){
  //     this.dollar= true
  //     this.percentage=false
  //    }

  //    else{
  //     this.percentage=true
  //     this.dollar= false
  //    }

  // }

  private prepareForm() {
    this.classForm = new UntypedFormGroup({
      termId: new UntypedFormControl('', [Validators.required]),
      title: new UntypedFormControl(this.batchDetails?.title ?? '', [
        Validators.required,
        onlyWhitespaceValidator,
        Validators.maxLength(30),
      ]),
      description: new UntypedFormControl(this.batchDetails?.description ?? ''),

      instructor: new UntypedFormControl(
        this.batchDetails?.instructor?.id ?? '',
        [Validators.required],
      ),
      feePerClass: new UntypedFormControl(
        this.batchDetails?.feePerSession?.replace(/[\$,]/g, '') ?? '',
        [Validators.required, Validators.min(0.1)],
      ),
      // minAge: new UntypedFormControl('', [Validators.required]),
      // maxAge: new UntypedFormControl('', [Validators.required]),
      // gender: new UntypedFormControl('', [Validators.required]),
      from: new UntypedFormControl(this.batchDetails?.from ?? '', [
        Validators.required,
        this.dateRangeValidator(),
      ]),
      to: new UntypedFormControl(this.batchDetails?.to ?? '', [
        Validators.required,
        this.dateRangeValidator(),
      ]),
      startTime: new UntypedFormControl(
        this.formatTime(this.batchDetails?.from) ?? '',
        [Validators.required, timeValidator],
      ),
      endTime: new UntypedFormControl(
        this.formatTime(this.batchDetails?.to) ?? '',
        [Validators.required, timeValidator],
      ),
      recurring: new UntypedFormControl(this.batchDetails?.recurring ?? false),
      maxCapacity: new UntypedFormControl(
        this.batchDetails?.maxCapacity ?? '',
        [
          Validators.required,
          Validators.min(1),
          Validators.pattern(/^[1-9][0-9]*$/),
        ],
      ),
      repeatEvery: new UntypedFormControl(
        this.batchDetails?.recurringPattern?.repeatEvery ?? '',
      ),
      frequency: new UntypedFormControl(
        this.batchDetails?.recurringPattern?.frequency ?? '',
        [Validators.required],
      ),
      recurrenceEnds: new UntypedFormControl('', [Validators.required]),
      repeatOn: new UntypedFormControl(
        this.batchDetails?.recurringPattern?.repeatOn ?? '',
        [Validators.required],
      ),
      endDate: new UntypedFormControl(
        this.batchDetails?.recurringPattern?.endDate ?? '',
        [Validators.required],
      ),
      endAfterOccurrences: new UntypedFormControl(
        this.batchDetails?.recurringPattern?.endAfterOccurrences ?? '',
        [Validators.required, Validators.min(1)],
      ),
      allowEnrollmentDuringTenure: new UntypedFormControl(
        this.batchDetails?.allowEnrollmentDuringTenure ?? false,
      ),
      chargeForCompleteClasses: new UntypedFormControl(
        this.batchDetails?.chargeForCompleteClasses ?? true,
      ),

      // plans: new UntypedFormArray([
      //   new UntypedFormGroup({
      //     discountType: new UntypedFormControl('', [Validators.required]),
      //     applicableBatchIds: new UntypedFormControl([], [Validators.required]),
      //     discountValue: new UntypedFormControl('', [Validators.required]),
      //     title: new UntypedFormControl('', [Validators.required]),
      //     discontEffectsOn: new UntypedFormControl(''),
      //     dollarVisible: new UntypedFormControl(),
      //   }),
      // ]),
    });

    if (this.receiveData?.batchId) {
      const controlNames = (this.batchDetails?.eligibilityCriteria ?? []).map(
        (criteria) => {
          return new UntypedFormGroup({
            key: new UntypedFormControl(criteria?.key ?? '', [
              Validators.required,
            ]),
            compareOperator: new UntypedFormControl(
              criteria?.compareOperator ?? '',
              [Validators.required],
            ),
            value: new UntypedFormControl(
              typeof criteria.value === 'string'
                ? criteria?.value.toLowerCase()
                : criteria?.value ?? '',
              [Validators.required],
            ),
            enableAge: new UntypedFormControl(!isNaN(Number(criteria.value))),
          });
        },
      );

      const eligibilityCriteriaArray = new UntypedFormArray(controlNames, [
        noDuplicateValuesValidator,
        compareOperatorValidator,
      ]);
      this.classForm.addControl(
        'eligibilityCriteria',
        eligibilityCriteriaArray,
      );
    } else {
      const controlNames = new UntypedFormArray(
        [
          new UntypedFormGroup({
            key: new UntypedFormControl('', [Validators.required]),
            compareOperator: new UntypedFormControl('', [Validators.required]),
            value: new UntypedFormControl('', [Validators.required]),
            // discontEffectsOn: new UntypedFormControl(''),
            enableAge: new UntypedFormControl(false),
          }),
        ],
        [noDuplicateValuesValidator, compareOperatorValidator],
      );
      this.classForm.addControl('eligibilityCriteria', controlNames);
    }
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
    if (control?.errors && control?.errors?.required) {
      return this.translate.instant('FORM_VALIDATIONS.REQUIRED', {
        name: fieldLabel,
      });
    }
    if (control?.errors && control?.errors?.pattern) {
      return this.translate.instant('FORM_VALIDATIONS.INVALID_BASE_PRICE', {
        formName: fieldLabel,
      });
    }
    if (control?.errors && control?.errors?.pattern) {
      return this.translate.instant('FORM_VALIDATIONS.INVALID_BASE_PRICE');
    } else if (control?.errors && control?.errors?.whitespace) {
      return this.translate.instant('FORM_VALIDATIONS.LEADING_WHITE_SPACES');
    } else if (control?.errors && control?.errors?.noNegativeNumbers) {
      return this.translate.instant('FORM_VALIDATIONS.NO_NEGATIVE_NUMBERS');
    } else if (control?.errors && control?.errors?.timeInvalid) {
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
    }
    if (control?.errors && control?.errors.maxlength) {
      return this.translate.instant('VALIDATIONS.MAX_LENGTH_TITLE', {
        maxLength: control.errors.maxlength.requiredLength,
        title: fieldLabel,
      });
    } else if (control.errors && control.errors.timeSame) {
      return this.translate.instant('VALIDATIONS.TIME_SAME');
    } else if (control?.errors && control?.errors?.min) {
      this.occurenceMinValueError = true;
      if (
        fieldLabel === this.formLabel.COUNT ||
        fieldLabel === this.formLabel.NO_OF_OCCURRENCES
      ) {
        return this.translate.instant('VALIDATIONS.NEGATIVE_VALUE', {
          minimumValue: control.errors?.min?.min,
        });
      } else {
        return this.translate.instant('VALIDATIONS.MIN_VALUE_CURRENCY', {
          minimumValue: control.errors?.min?.min,
        });
      }
    }
  }

  public getError(name: string): void {
    return this.translate.instant('FORM_VALIDATIONS.REQUIRED', { name });
  }

  // public selectedTag(event: string[]): void {
  //   this.classForm.get('tags')?.patchValue(event);
  // }

  public onRadioButtonChange(event: MatRadioChange): void {
    if (event.value === RecurrenceEnd.END_OF_DAY) {
      this.selectedRecurrence = RecurrenceEnd.END_OF_DAY;
      this.enableRecuurence = true;
      this.classForm.get('endDate')?.setValidators([Validators.required]);
      this.classForm.get('endDate')?.updateValueAndValidity();
      this.maxOccurenceError = false;
      this.errMsg = '';
    } else {
      this.enableRecuurence = false;
      this.classForm.get('endDate')?.clearValidators();
      this.classForm.get('endDate')?.setValue('');
      this.classForm.get('endDate')?.updateValueAndValidity();
    }
    if (event.value === RecurrenceEnd.OCCURENCE_BEFORE_ENDS) {
      this.selectedRecurrence = RecurrenceEnd.OCCURENCE_BEFORE_ENDS;
      this.enableOccurrence = true;
      this.classForm
        .get('endAfterOccurrences')
        ?.setValidators([Validators.required, Validators.min(1)]);
      this.classForm.get('endAfterOccurrences')?.updateValueAndValidity();
      this.maxOccurenceError = false;
      this.errMsg = '';
    } else {
      this.enableOccurrence = false;
      this.classForm.get('endAfterOccurrences')?.clearValidators();
      this.classForm.get('endAfterOccurrences')?.setValue('');
      this.classForm.get('endAfterOccurrences')?.updateValueAndValidity();
    }
  }

  public getTitle(): void {
    if (this.occurenceMinValueError) {
      this.occurenceMinValueError = false;
    }
    this.header =
      this.translate.instant('BATCHES.NEW_BATCH') +
      '(' +
      this.titlecasePipe.transform(this.classForm.value.title) +
      ')';
    if (this.stepper) {
      this.stepper.next();
    }
  }

  public getDataForSummary(): void {
    this.errorMessage = '';
    this.summaryData = this.classForm.value;
    this.frequencyStep.completed = true;
    this.stepper?.next();
  }

  public getTerm(): void {
    if (this.stepper) {
      this.stepper.selectedIndex = 2;
      this.stepper.next();
    }
  }

  public get detailsEnable() {
    const controlNames = [
      'title',
      'instructor',
      'feePerClass',
      'eligibilityCriteria',
      'maxCapacity',
    ];
    const isFormValid = () =>
      controlNames.every(
        (controlName) => this.classForm.get(controlName)?.valid,
      );
    if (isFormValid()) {
      return true;
    }
    return false;
  }

  // public get discountEnable() {
  //   const controlNames = [
  //     'discountType',
  //     'applicableBatchIds',
  //     'discountValue',
  //     'title',
  //   ];
  //   const isFormValid = () =>
  //     controlNames.every(
  //       (controlName) => this.classForm.get(controlName)?.valid,
  //     );
  //   if (isFormValid()) {
  //     return true;
  //   }
  //   return false;
  // }

  public get frequencyEnable() {
    if (this.classForm?.controls.recurring?.value === true) {
      if (this.maxOccurenceError) {
        return false;
      }
      const controlNames = [
        'from',
        'repeatEvery',
        'startTime',
        'endTime',
        'frequency',
      ];
      const isFormValidAndDirty = () =>
        controlNames.every(
          (controlName) => this.classForm.get(controlName)?.valid,
        );
      this.recurringOccurrrences =
        this.classForm.controls.endDate.value ||
        this.classForm.controls.endAfterOccurrences.value > 0;
      if (isFormValidAndDirty()) {
        if (
          (this.classForm.controls?.frequency.value === 2 &&
            this.classForm.controls?.repeatOn.value[0] !== undefined) ||
          this.classForm.controls?.frequency.value === 1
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
          (controlName) => this.classForm.get(controlName)?.valid,
        );
      this.recurringOccurrrences = true;
      if (isFormValidAndDirty()) {
        this.schedulePreview();
        return true;
      }
      return false;
    }
  }

  // public get timings() {
  //   if (this.classForm?.controls.recurring?.value === true) {
  //     const controlNames = [
  //       'from',
  //       'repeatEvery',
  //       'startTime',
  //       'endTime',
  //       'repeatOn',
  //     ];
  //     const isFormValid = () =>
  //       controlNames.every(
  //         (controlName) => this.classForm.get(controlName)?.valid,
  //       );
  //     if (isFormValid()) {
  //       this.schedulePreview();
  //       return true;
  //     }
  //     return false;
  //   }
  //   return false;
  // }

  public schedulePreview() {
    const editData: Batch = this.classForm?.value;
    const editFromTime = this.changeTimeCombineWithDate(
      convert12HourTo24Hour(this.classForm.get('startTime')?.value),
      this.classForm.get('from')?.value,
    );
    if (this.classForm.get('recurring')?.value) {
      this.editEndTime = this.changeTimeCombineWithDate(
        convert12HourTo24Hour(this.classForm.get('endTime')?.value),
        this.classForm.get('from')?.value,
      );
      this.editDateTime = this.changeTimeCombineWithDate(
        convert12HourTo24Hour(this.classForm.get('endTime')?.value),
        this.classForm.get('endDate')?.value,
      );
    } else {
      this.editEndTime = this.changeTimeCombineWithDate(
        convert12HourTo24Hour(this.classForm.get('endTime')?.value),
        this.classForm.get('to')?.value,
      );
    }
    if (editFromTime && this.editEndTime) {
      this.recurringData = CreateFrequency.BindForm(
        editData,
        editFromTime,
        this.editEndTime,
        this.enableRecuurence,
        this.enableOccurrence,
        this.editDateTime !== null ? this.editDateTime : '',
      );
    }
  }

  public get discountStepEnable() {
    if (this.classForm.get('plans')?.valid) {
      return true;
    }
    return false;
  }

  dateRangeValidator(): ValidatorFn {
    return (control: AbstractControl): { [key: string]: any } | null => {
      const fromDate = control.parent?.get('from')?.value;
      let toDate: any;
      if (this.classForm?.get('recurring')?.value === true) {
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

  public onBatchTypeSelect(batchType: Term) {
    this.batchCode = batchType?.code;
    this.batch = batchType.title;
    this.termDetails = batchType;
    if (
      this.termDetails?.startDate &&
      this.termDetails?.startDate?.getTime() > new Date().getTime()
    ) {
      this.viewDate = this.termDetails?.startDate;
    } else {
      this.viewDate = new Date();
    }
    this.classForm.get('termId')?.patchValue(batchType.id);
    if (this.batchTypeStep) {
      this.batchTypeStep.completed = true;
    }
    if (this.stepper) {
      this.stepper.next();
    }
  }

  get discountArray() {
    return this.classForm.get('plans') as FormArray;
  }

  get eligibilityArray() {
    return this.classForm.get('eligibilityCriteria') as FormArray;
  }

  get classFormControls() {
    return this.classForm.controls;
  }

  public addDiscounts(): void {
    this.discountArray.push(
      new UntypedFormGroup({
        discountType: new UntypedFormControl('', [Validators.required]),
        applicableBatchIds: new UntypedFormControl('', [Validators.required]),
        discountValue: new UntypedFormControl('', [Validators.required]),
        title: new UntypedFormControl('', [Validators.required]),
        dollarVisible: new UntypedFormControl(),
        // discontEffectsOn: new UntypedFormControl(''),
      }),
    );
  }

  public discountDisableCondition(): boolean {
    if (this.discountArray.length === 1) {
      return true;
    }
    return false;
  }

  public deleteDiscount(i: number): void {
    if (!this.discountDisableCondition()) this.discountArray.removeAt(i);
  }

  // public discountStepBtn(): void {
  //   this.summaryData = this.classForm.value;
  //   if (this.discountStep) {
  //     this.discountStep.completed = true;
  //   }
  //   if (this.stepper) {
  //     this.stepper.next();
  //   }
  // }

  public onStapeChange(event: StepperSelectionEvent) {
    this.selectedIndex = event.selectedIndex;
    if (event.selectedIndex === 3) {
      this.frequencyStep.completed = true;
      this.summaryData = this.classForm.value;
      this.getInstructors();
    }
    if (event.selectedIndex === 1) {
      this.getInstructorsList();
    }
    if (this.classForm.value.title) {
      this.header =
        this.translate.instant('BATCHES.NEW_BATCH') +
        '(' +
        this.titlecasePipe.transform(this.classForm.value.title) +
        ')';
    }
  }

  visibility() {
    this.visible = false;
  }

  dollarVisibility() {
    this.dollarVisible = true;
  }

  showDescription() {
    if (!this.visible && this.classForm.controls.description.value === '') {
      this.visible = true;
    }
  }

  // customTimeValidator() {
  //   this.endDate = this.classForm.controls.endDate.value
  //   const startDate = this.classForm.get('startDate')?.value;
  //   const endDate = this.classForm.get('endDate')?.value;
  //   const startTime = this.classForm.get('startTime')?.value;
  //   const endTime = this.classForm.get('endTime')?.value;

  //   if(this.classForm?.controls['recurring']?.value === true){
  //     if (startDate && endDate ) {
  //       if (!(startDate.isSame(endDate))) {
  //         this.classForm.get('endTime')?.clearValidators();
  //         this.classForm.get('endTime')?.updateValueAndValidity();
  //         this.classForm.get('endTime')?.setValidators([Validators.required]);
  //         this.classForm.get('endTime')?.updateValueAndValidity();
  //         this.classForm.get('startTime')?.clearValidators();
  //         this.classForm.get('startTime')?.updateValueAndValidity();

  //       } else if (startDate.isSame(endDate)) {
  //         if (startTime < endTime) {
  //           this.classForm.get('endTime')?.clearValidators();
  //           this.classForm.get('endTime')?.updateValueAndValidity();
  //           this.classForm.get('startTime')?.clearValidators();
  //           this.classForm.get('startTime')?.updateValueAndValidity()

  //         } else {
  //           this.classForm.get('endTime')?.setValidators([Validators.required, timeValidator()])
  //           this.classForm.get('endTime')?.updateValueAndValidity();
  //           this.classForm.get('startTime')?.setValidators([Validators.required, timeValidator()])
  //           this.classForm.get('startTime')?.updateValueAndValidity();
  //         }
  //       }
  //     }

  //   }

  //   else{
  //     this.classForm?.get('endDate')?.clearValidators();
  //     this.classForm?.get('endDate')?.updateValueAndValidity();

  //   }
  // }
  //   if (startDate && endDate) {
  //     if (!(startDate.isSame(endDate))) {
  //       this.classForm.get('endTime')?.clearValidators();
  //       this.classForm.get('endTime')?.updateValueAndValidity();
  //       this.classForm.get('endTime')?.setValidators([Validators.required]);
  //       this.classForm.get('endTime')?.updateValueAndValidity();
  //       this.classForm.get('startTime')?.clearValidators();
  //       this.classForm.get('startTime')?.updateValueAndValidity();

  //     } else if (startDate.isSame(endDate)) {
  //       if (startTime < endTime) {
  //         this.classForm.get('endTime')?.clearValidators();
  //         this.classForm.get('endTime')?.updateValueAndValidity();
  //         this.classForm.get('startTime')?.clearValidators();
  //         this.classForm.get('startTime')?.updateValueAndValidity()

  //       } else {
  //         this.classForm.get('endTime')?.setValidators([Validators.required, timeValidator()])
  //         this.classForm.get('endTime')?.updateValueAndValidity();
  //         this.classForm.get('startTime')?.setValidators([Validators.required, timeValidator()])
  //         this.classForm.get('startTime')?.updateValueAndValidity();
  //       }
  //     }
  //   }
  // }

  public timeValidator(control: AbstractControl): ValidationErrors | null {
    const startTime = control.parent?.get('startTime')?.value;
    const endTime = control.parent?.get('endTime')?.value;

    if (startTime && endTime) {
      const startTimeComponents = startTime.match(/(\d+):(\d+)\s*(\w+)/);
      const endTimeComponents = endTime.match(/(\d+):(\d+)\s*(\w+)/);

      if (startTimeComponents && endTimeComponents) {
        const hours1 = parseInt(startTimeComponents[1], 10);
        const minutes1 = parseInt(startTimeComponents[2], 10);
        const period1 = startTimeComponents[3];

        const hours2 = parseInt(endTimeComponents[1], 10);
        const minutes2 = parseInt(endTimeComponents[2], 10);
        const period2 = endTimeComponents[3];
        const adjustedHours1 =
          period1 === 'PM' && hours1 !== 12 ? hours1 + 12 : hours1;
        const adjustedHours2 =
          period2 === 'PM' && hours2 !== 12 ? hours2 + 12 : hours2;

        const time1InMinutes = adjustedHours1 * 60 + minutes1;
        const time2InMinutes = adjustedHours2 * 60 + minutes2;

        if (time1InMinutes > time2InMinutes) {
          return { timeInvalid: true };
        } else if (time1InMinutes === time2InMinutes) {
          return { timeSame: true };
        } else {
          if (
            control.parent?.get('startTime')?.errors?.timeInvalid ||
            control.parent?.get('endTime')?.errors?.timeInvalid
          ) {
            control.parent?.get('startTime')?.setErrors(null);
            control.parent?.get('endTime')?.setErrors(null);
          }
        }
      }
    }
    return null;
  }

  public getClassesList(termId: number): void {
    this.dataSubs.push(
      this.classService
        .getClassesList(termId)
        .subscribe((res: BatchListResponse) => {
          if (res?.success && res?.responseData) {
            this.classesList = new MatTableDataSource<Batch>(res?.responseData);
            this.dataSource = this.classesList;
          } else if (this.classesList) {
            this.classesList.data = [];
          }
        }),
    );
  }

  public createClass(): void {
    const postBody = this.classForm.value;
    const editFromTime = this.changeTimeCombineWithDate(
      convert12HourTo24Hour(this.classForm.get('startTime')?.value),
      this.classForm.get('from')?.value,
    );
    if (this.classForm.get('recurring')?.value) {
      this.editEndTime = this.changeTimeCombineWithDate(
        convert12HourTo24Hour(this.classForm.get('endTime')?.value),
        this.classForm.get('from')?.value,
      );
      this.editDateTime = this.changeTimeCombineWithDate(
        convert12HourTo24Hour(this.classForm.get('endTime')?.value),
        this.classForm.get('endDate')?.value,
      );
    } else {
      this.editEndTime = this.changeTimeCombineWithDate(
        convert12HourTo24Hour(this.classForm.get('endTime')?.value),
        this.classForm.get('to')?.value,
      );
    }
    if (editFromTime && this.editEndTime) {
      const formData = CreateBatch.BindForm(
        postBody,
        editFromTime,
        this.editEndTime,
        this.enableRecuurence,
        this.enableOccurrence,
        this.editDateTime !== null ? this.editDateTime : '',
      );
      this.loader = true;
      this.dataSubs.push(
        this.classService.createClass(formData).subscribe({
          next: (response: CreateClassResponse) => {
            if (response.success) {
              this.dialogRef.close(true);
              this.snackBar.open(
                this.translate.instant('BATCHES.BATCH_CREATED'),
                this.translate.instant('GLOBAL.ok'),
                { duration: 5000 },
              );
            } else {
              this.showError = true;
              this.errorMessage = response.message;
              let errorMessage: string;
              switch (this.errorMessage) {
                case CreateBatchError.ERROR_LOCATION_CONFLICT_FOR_APPLICABLE_BATCH_IDS:
                  errorMessage = this.translate.instant(
                    'BATCHES.ERROR.error_location_conflict_for_applicable_batch_ids',
                  );
                  break;
                case CreateBatchError.ERROR_APPLICABLE_BATCH_CROSSED_ENDDATE:
                  errorMessage = this.translate.instant(
                    'BATCHES.ERROR.error_applicable_batch_crossed_enddate',
                  );
                  break;
                case CreateBatchError.ERROR_APPLICABLE_BATCH_IDS_DATE_CONFLICT:
                  errorMessage = this.translate.instant(
                    'BATCHES.ERROR.error_applicable_batch_ids_date_conflict',
                  );
                  break;
                case CreateBatchError.ERROR_INVALID_INSTRUCTOR_ID:
                  errorMessage = this.translate.instant(
                    'BATCHES.ERROR.error_invalid_instructor_id',
                  );
                  break;
                case CreateBatchError.ERROR_BATCH_OCCURRENCES_HAS_EXCEEDED:
                  errorMessage = this.translate.instant(
                    'BATCHES.FREQUENCY_ERRORS.error_batch_occurences_exceeded',
                  );
                  break;
                case CreateBatchError.ERROR_CLASS_SHOULD_BE_SAME_DATE:
                  errorMessage = this.translate.instant(
                    'BATCHES.ERROR.error_recurrence_fromDate_and_toDate_should_be_same_day',
                  );
                  break;
                case CreateBatchError.ERROR_BATCH_END_DATE_NOT_VALID:
                  errorMessage = this.translate.instant(
                    'BATCHES.FREQUENCY_ERRORS.BATCH_CREATION_FAILED',
                  );
                  break;
                case CreateBatchError.ERROR_BATCH_START_DATE_NOT_VALID:
                  errorMessage = this.translate.instant(
                    'BATCHES.FREQUENCY_ERRORS.BATCH_CREATION_FAILED',
                  );
                  break;
                case CreateBatchError.ERROR_END_DATE_CONFLICT:
                  errorMessage = this.translate.instant(
                    'BATCHES.FREQUENCY_ERRORS.error_recurrence_end_date_conflict',
                  );
                  break;
                case CreateBatchError.ERROR_INVALID_APPLICABLE_BATCHIDS:
                  errorMessage = 'Invalid applicable batch IDs.';
                  break;
                default:
                  errorMessage = this.translate.instant('GLOBAL.ERROR');
              }
              this.openSnackBar(errorMessage);
            }
            this.loader = false;
          },
        }),
      );
    }
  }

  public openSnackBar(
    message: string,
    action: string = 'Close',
    duration: number = 3000,
  ) {
    this.snackBar.open(message, action, {
      duration,
    });
  }

  public changeTimeCombineWithDate(
    newTime: string,
    originalDate: Date,
  ): string | null {
    const date = new Date(originalDate);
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

  // get initialDate() {
  //   if (this.receiveData?.batchId) {
  //     const fromDate = this.classForm?.get('from')?.value;
  //     return fromDate instanceof Date
  //       ? fromDate.toLocaleDateString('en-US', {
  //           month: 'short',
  //           day: '2-digit',
  //           year: 'numeric',
  //         })
  //       : '';
  //   } else {
  //     return this.classForm?.get('from')?.value.format('MMM DD, YYYY ');
  //   }
  // }

  // get finalDate() {
  //   if (this.receiveData?.batchId) {
  //     const toDate = this.classForm?.get('to')?.value;
  //     return toDate instanceof Date
  //       ? toDate.toLocaleDateString('en-US', {
  //           month: 'short',
  //           day: '2-digit',
  //           year: 'numeric',
  //         })
  //       : '';
  //   } else {
  //     return this.classForm?.get('to')?.value.format('MMM DD, YYYY ');
  //   }
  // }

  onCheckBoxSelect(event: number[]): void {
    this.classForm.get('repeatOn')?.patchValue(event);
    this.selectedDay = event;
  }

  detectCriteria(i: number) {
    const criteriaModeControl = this.eligibilityArray.at(i)?.get('key');
    if (criteriaModeControl) {
      const criteriaModes = criteriaModeControl.value;
      const formGroup = this.eligibilityArray.at(i) as UntypedFormGroup;
      if (criteriaModes === CriteriaMode.AGE.toLowerCase()) {
        formGroup.get('enableAge')?.setValue(true);
        this.controlType = 'number';
        formGroup.get('value')?.setValue('');
        formGroup
          .get('value')
          ?.setValidators([
            Validators.required,
            Validators.min(1),
            Validators.max(125),
          ]);
        formGroup.get('value')?.updateValueAndValidity();
      } else if (criteriaModes === CriteriaMode.GENDER.toLowerCase()) {
        formGroup.get('enableAge')?.setValue(false);
        this.controlType = 'text';
        formGroup
          .get('value')
          ?.setValidators([
            Validators.required,
            Validators.pattern('[a-zA-Z ]*'),
          ]);
        formGroup.get('value')?.updateValueAndValidity();
      }
    }
  }

  // operandTypeChange(event: MatSelectChange, i: number): void {
  //   const e = event;
  //   (
  //     (this.rulesForm.get('rules') as UntypedFormArray).controls[
  //       i
  //     ] as UntypedFormGroup
  //   )
  //     .get('operandValues')
  //     .setValue(null);
  //   if (e.value === OperandType.BUSINESS_CENTER) {
  //     this.getBusinessCenters();
  //   }
  //   if (e.value === OperandType.FOLDER) {
  //     this.getDescendents();
  //   }
  // }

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
  }

  public criteriaDisableCondition(): boolean {
    if (this.eligibilityArray.length === 1) {
      return true;
    }
    return false;
  }

  public deleteCriteria(i: number): void {
    if (!this.criteriaDisableCondition()) this.eligibilityArray.removeAt(i);
  }

  onCodeChange() {
    this.codeChanged = true;
    this.textVerified = false;
  }

  verifyCode() {
    const code = this.classForm?.get('batchCode')?.value.trim();
    const codeInput = new CodeInput().bindInput(code);
    this.dataSubs.push(
      this.classService.verifyBatchCode(codeInput).subscribe((response) => {
        if (response.success) {
          this.classForm?.get('codeVerified')?.setValue(true);
          this.codeChanged = false;
          this.textVerified = true;
          this.snackBar.open(
            this.translate.instant('BATCHES.BATCH_CODE_VERIFIED_SUCCESS'),
            this.translate.instant('GLOBAL.ok'),
            { duration: 5000 },
          );

          this._changeDetectorRef.detectChanges();
        } else {
          this.classForm?.get('codeVerified')?.setValue(null);
          if (response.error) {
            this.snackBar.open(
              this.translate.instant(`BATCHES.${response.error}`),
              'X',
              { duration: 5000 },
            );
          }
        }
      }),
    );
  }

  get classPrice() {
    if (this.discountArray.get('discountValue')?.value) {
      return true;
    }
    return false;
  }

  public totalDiscount(i: number) {
    const fee = this.classForm.get('feePerClass')?.value;
    const mode = this.discountArray.at(i).get('discountType')?.value;
    const value = this.discountArray.at(i).get('discountValue')?.value;
    const formGroup = this.discountArray.at(i) as UntypedFormGroup;
    if (mode === DiscountMode.FLAT) {
      formGroup.get('dollarVisible')?.setValue(true);
      this.classValue = fee - value;
      return fee - value;
    } else if (mode === DiscountMode.PERCENTAGE) {
      formGroup.get('dollarVisible')?.setValue(false);
      this.classValue = fee - (fee * value) / 100;
      return fee - (fee * value) / 100;
    } else {
      return;
    }
  }

  public toogleBtn(): void {
    if (this.classForm?.controls.recurring?.value === false) {
      this.classForm?.get('repeatEvery')?.clearValidators();
      this.classForm?.get('repeatEvery')?.updateValueAndValidity();
      // this.classForm?.get('to')?.setValidators([Validators.required]);
      // this.classForm?.get('to')?.updateValueAndValidity();
      this.classForm?.get('repeatOn')?.clearValidators();
      this.classForm?.get('repeatOn')?.updateValueAndValidity();
      this.classForm?.get('frequency')?.clearValidators();
      this.classForm?.get('frequency')?.updateValueAndValidity();
      this.classForm?.get('endDate')?.clearValidators();
      this.classForm?.get('endDate')?.updateValueAndValidity();
      this.classForm?.get('endAfterOccurrences')?.clearValidators();
      this.classForm?.get('endAfterOccurrences')?.updateValueAndValidity();
    } else {
      this.classForm
        ?.get('repeatEvery')
        ?.setValidators([Validators.required, Validators.min(1)]);
      this.classForm?.get('repeatEvery')?.updateValueAndValidity();
      // this.classForm?.get('to')?.clearValidators();
      // this.classForm?.get('to')?.updateValueAndValidity();
      this.classForm?.get('repeatOn')?.setValidators([Validators.required]);
      this.classForm?.get('repeatOn')?.updateValueAndValidity();
      this.classForm?.get('frequency')?.setValidators([Validators.required]);
      this.classForm?.get('frequency')?.updateValueAndValidity();
      this.classForm
        ?.get('endDate')
        ?.setValidators([Validators.required, this.dateRangeValidator()]);
      this.classForm?.get('endDate')?.updateValueAndValidity();
      this.classForm
        ?.get('endAfterOccurrences')
        ?.setValidators([Validators.required, Validators.min(1)]);
      this.classForm?.get('endAfterOccurrences')?.updateValueAndValidity();
    }
  }

  getSelectedItems(i: number): string {
    const selectedBatches = this.discountArray.at(i).value;
    if (
      !selectedBatches.applicableBatchIds ||
      selectedBatches.applicableBatchIds.length === 0
    ) {
      return '';
    }

    const selectedCount = selectedBatches.applicableBatchIds.length;

    if (selectedCount === 1) {
      return selectedBatches.applicableBatchIds[0].title;
    }
    return `${selectedBatches.applicableBatchIds[0].title} (+${
      selectedCount - 1
    } more)`;
  }

  public getMaxOccurenceErr(event: MaxOccurenceErr) {
    this.maxOccurenceError = event?.maxOccurenceError;
    this.errMsg = event?.errMsg;
    if (this.maxOccurenceError) {
      this.classForm?.controls?.endAfterOccurrences?.setErrors({
        apiError: true,
      });
    }
  }

  // public ValueChange() {
  //   this.schedulePreview();
  // }

  get recurringValue() {
    return this.classForm?.controls?.recurring?.value;
  }

  public verifyOccurenceChange() {
    if (this.classForm?.dirty) {
      this.maxOccurenceError = false;
      if (this.classForm?.controls?.endAfterOccurrences?.value > 0) {
        this.occurenceMinValueError = false;
      } else {
        this.occurenceMinValueError = true;
      }
    } else {
      this.maxOccurenceError = true;
    }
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

  ngOnDestroy(): void {
    this.clearDataSubs();
  }

  public totalClassesCount(event: number) {
    this.totalNoOfOccurrences = event;
  }
}
