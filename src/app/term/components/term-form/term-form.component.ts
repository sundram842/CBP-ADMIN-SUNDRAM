import {
  ChangeDetectorRef,
  Component,
  Inject,
  OnDestroy,
  ViewChild,
} from '@angular/core';
import {
  AbstractControl,
  FormGroup,
  UntypedFormControl,
  UntypedFormGroup,
  ValidatorFn,
  Validators,
} from '@angular/forms';
import {
  CreateTermResponse,
  TermDetailResponse,
  TermService,
} from '../../data-providers/term.service';
import { CreateTerm } from '../../models/createTerm';
import { TranslateService } from '@ngx-translate/core';
import { MatStep, MatStepper } from '@angular/material/stepper';
import { MatSnackBar } from '@angular/material/snack-bar';
import {
  MAT_DIALOG_DATA,
  MatDialog,
  MatDialogRef,
} from '@angular/material/dialog';
import { ConfirmationDialogComponent } from 'src/app/global/components/confirmation-dialog/confirmation-dialog.component';
import { BatchFormComponent } from 'src/app/batch/components/batch-form/batch-form.component';
import { Term } from '../../models/term.model';
import {
  CodeInput,
  Confirmation,
  TermInput,
} from '../../models/term-constants';
import { TermForm, termPayCycle } from '../../models/constants';
import { SessionService } from 'src/app/global/services/session-service/session.service';
import { DateError } from 'src/app/batch/models/update-frequency';
import { SubscriptionBase } from 'src/app/global/utils/subscription-base';
import { onlyWhitespaceValidator } from 'src/app/global/components/custom-validation/no-white-space-validator';
import { StepperSelectionEvent } from '@angular/cdk/stepper';
import { environment } from 'src/environments/environment';

@Component({
  selector: 'app-term-form',
  templateUrl: './term-form.component.html',
  styleUrls: ['./term-form.component.scss'],
})
export class TermFormComponent extends SubscriptionBase implements OnDestroy {
  public termName?: string;

  public showError?: boolean;

  public errorMessage?: string;

  public LocationName?: string;

  public visible: boolean = true;

  public intervalDays?: number;

  public verifyTextBtn: boolean = false;

  public enableRecuurence: boolean = false;

  public enableOccurrence: boolean = false;

  public header?: string = 'New Courses';

  public location!: string;

  public minDate!: Date;

  public maxDate!: Date;

  public title?: string;

  public codeExists?: boolean;

  public isCodeChanged: boolean = false;

  @ViewChild('stepper') private stepper!: MatStepper;

  @ViewChild('batchDetailStep')
  private batchDetailStep!: MatStep;

  @ViewChild('frequencyStep')
  private frequencyStep!: MatStep;

  public summaryData?: Term;

  public batchForm!: FormGroup<TermForm>;

  public payCycle: TermInput[] = termPayCycle;

  @ViewChild('tagAutoComplete') tagAutoComplete: any;

  public codeChanged!: boolean;

  public textVerified!: boolean;

  public termId?: number;

  public disablePayCycle: boolean = environment.deactivatePayCycal;

  constructor(
    private readonly termService: TermService,
    private readonly translate: TranslateService,
    private readonly snackBar: MatSnackBar,
    private readonly dialog: MatDialog,
    private changeDetectorRef: ChangeDetectorRef,
    private readonly sessionService: SessionService,
    private readonly dialogRef: MatDialogRef<TermFormComponent>,
    @Inject(MAT_DIALOG_DATA) private readonly isOpenConfirmPopup: boolean,
  ) {
    super();
  }

  public ngOnInit(): void {
    this.minDate = new Date();
    this.prepareForm();
    const locationDisplayName = this.sessionService.getLocationDisplayName();
    if (locationDisplayName) {
      this.LocationName = locationDisplayName;
    }
  }

  public onStapeChange(event: StepperSelectionEvent) {
    if (event.selectedIndex === 2) {
      this.frequencyStep.completed = true;
      this.summaryData = this.batchForm.value;
    }
    this.header = this.batchForm.value.title;
  }

  public prepareForm(): void {
    this.batchForm = new UntypedFormGroup({
      title: new UntypedFormControl('', [
        Validators.required,
        Validators.maxLength(30),
        onlyWhitespaceValidator,
      ]),
      notes: new UntypedFormControl('', [
        Validators.required,
        Validators.maxLength(300),
        onlyWhitespaceValidator,
      ]),
      startDate: new UntypedFormControl('', [
        Validators.required,
        this.dateRangeValidator(),
      ]),
      endDate: new UntypedFormControl('', [
        Validators.required,
        this.dateRangeValidator(),
      ]),
      payCycle: new UntypedFormControl('', [Validators.required]),
    });
  }

  public addNewBatch(): void {
    //this.dialogRef.close();
    let postBody = this.batchForm.value;
    let formData = CreateTerm.BindFormData(postBody);
    this.dataSubs.push(
      this.termService.createBatch(formData).subscribe({
        next: (response: CreateTermResponse) => {
          if (response.success) {
            if (this.isOpenConfirmPopup) {
              this.openConfirmPopup();
            }
            this.termId = response.id;
            this.showError = false;
            this.dialogRef.close(true);
          } else {
            if (response.error[0].code !== DateError.PAST_DATE_ERROR) {
              this.batchForm.get('startDate')?.setErrors({ invalidDate: true });
              this.batchForm.get('endDate')?.setErrors({ invalidDate: true });
              this.showError = true;
              if (response.error[0].additionalInfo.conflictedBatches) {
                if (
                  response.error[0].additionalInfo.conflictedBatches.length ===
                  1
                ) {
                  this.title =
                    response.error[0].additionalInfo.conflictedBatches[0]
                      .title + ' class';
                } else {
                  this.title = 'multiple classes';
                }
              }
              if (response.error[0].additionalInfo.conflictedTerms) {
                if (
                  response.error[0].additionalInfo.conflictedTerms.length === 1
                ) {
                  this.title =
                    response.error[0].additionalInfo.conflictedTerms[0].title +
                    ' term';
                  this.openSnackBar(
                    `TERMS.ERROR.TERM_FREQUENCY_CONFLICT_ERROR`,
                  );
                } else {
                  this.title = 'multiple terms';
                }
              }
            } else {
              this.openSnackBar('GLOBAL.ERROR');
            }
            this.errorMessage = '';
          }
        },
      }),
    );
  }

  public clearInvalidDate() {
    return (control: AbstractControl): { [key: string]: any } | null => {
      const fromDate = control.parent?.get('startDate')?.value;
      const toDate = control.parent?.get('endDate')?.value;

      if (!fromDate || !toDate) {
        return null;
      }
      const parsedFromDate = new Date(fromDate);
      const parsedToDate = new Date(toDate);

      if (parsedFromDate < parsedToDate) {
        this.batchForm.get('startDate')?.setErrors(null);
        this.batchForm.get('endDate')?.setErrors(null);
      } else {
        return { dateRange: true };
      }
      return null;
    };
  }

  public updateDisableCondition() {
    if (
      this.batchForm?.get('startDate')?.invalid ||
      this.batchForm?.get('endDate')?.invalid
    ) {
      return true;
    } else {
      return false;
    }
  }

  public get detailsEnable() {
    const controlNames = ['title', 'notes'];
    const isFormValid = () =>
      controlNames.every(
        (controlName) => this.batchForm.get(controlName)?.valid,
      );
    if (isFormValid()) {
      return true;
    } else {
      return false;
    }
  }

  public get scheduleEnable() {
    const controlNames = ['startDate', 'endDate', 'payCycle'];
    const isFormValid = () =>
      controlNames.every(
        (controlName) => this.batchForm.get(controlName)?.valid,
      );
    if (isFormValid()) {
      this.showError = false;
      return true;
    } else {
      return false;
    }
  }

  public getErrorMessage(
    control: AbstractControl,
    fieldLabel: string,
    fieldLabel2?: string,
    afterBeforeDate?: string,
  ): void {
    if (control?.errors && control?.errors?.required) {
      return this.translate.instant('FORM_VALIDATIONS.REQUIRED', {
        name: fieldLabel,
      });
    } else if (control?.errors && control?.errors?.maxlength) {
      return this.translate.instant('VALIDATIONS.MAX_LENGTH_TITLE', {
        maxLength: control?.errors?.maxlength?.requiredLength,
        title: fieldLabel,
      });
    } else if (control?.errors && control?.errors?.matDatepickerMin) {
      return this.translate.instant('FORM_VALIDATIONS.PATTERN', {
        name: fieldLabel,
      });
    } else if (control?.errors && control?.errors?.dateRange) {
      return this.translate.instant('FORM_VALIDATIONS.DATERANGE', {
        name: fieldLabel,
        compareDate: fieldLabel2,
        timeline: afterBeforeDate,
      });
    } else if (control.errors && control.errors.whitespace) {
      return this.translate.instant('FORM_VALIDATIONS.LEADING_WHITE_SPACES');
    }
    return;
  }

  public getError(name: string): void {
    return this.translate.instant('FORM_VALIDATIONS.REQUIRED', { name: name });
  }

  private dateRangeValidator(): ValidatorFn {
    return (control: AbstractControl): { [key: string]: any } | null => {
      const fromDate = control.parent?.get('startDate')?.value;
      const toDate = control.parent?.get('endDate')?.value;

      if (!fromDate || !toDate) {
        return null;
      }
      const parsedFromDate = new Date(fromDate);
      const parsedToDate = new Date(toDate);

      if (parsedFromDate >= parsedToDate) {
        return { dateRange: true };
      } else if (parsedToDate <= parsedFromDate) {
        return { dateRange: true };
      } else {
        if (
          control.parent?.get('startDate')?.invalid ||
          control.parent?.get('endDate')?.invalid
        ) {
          control.parent?.get('startDate')?.setErrors(null);
          control.parent?.get('endDate')?.setErrors(null);
        }
      }
      return null;
    };
  }

  public getDataForSummary(): void {
    this.summaryData = this.batchForm.value;
    this.frequencyStep.completed = true;
    this.stepper.next();
  }

  public getTitle(): void {
    this.batchDetailStep.completed = true;
    this.header = this.batchForm.value.title;
    this.stepper.next();
  }

  public selectedTag(event: string[]): void {
    this.batchForm?.get('tags')?.patchValue(event);
  }

  public openConfirmPopup(): void {
    let checkCircle = true;
    const data: Confirmation = {
      title: this.translate.instant('BATCHES.CONFIRM_TITLE'),
      acceptLabel: this.translate.instant('BATCHES.CONFIRM_ACCEPT_LABEL'),
      rejectLabel: this.translate.instant('BATCHES.CONFIRM_REJECT_LABEL'),
      checkCircle,
    };
    const dialogRef = this.dialog.open(ConfirmationDialogComponent, {
      width: '400px',
      data: data,
      disableClose: true,
    });

    dialogRef.afterClosed().subscribe(
      (result: any) => {
        if (result) {
          if (this.termId) {
            this.termService
              .getBatchesDeatails(this.termId)
              .subscribe((res: TermDetailResponse) => {
                if (res.success && res.responseData) {
                  this.openBatchForm(res.responseData);
                }
              });
          }
        }
      },
      (error) => {
        throw error;
      },
    );
  }

  private openBatchForm(termDetail: Term): void {
    this.dialog.open(BatchFormComponent, {
      width: '1200px',
      panelClass: ['custommodal', 'tabsModal'],
      data: {
        location: this.location,
        title: this.summaryData?.title,
        data: termDetail,
      },
    });

    // batchFormDialogRef.afterClosed().subscribe(
    //   (result: any) => {
    //     if (!result) {
    //       this.snackBar.open(
    //         this.translate.instant('GLOBAL.ERROR'),
    //         this.translate.instant('GLOBAL.ok'),
    //         {
    //           duration: 5000,
    //         },
    //       );
    //     }
    //   },
    //   (error) => {
    //     throw error;
    //   },
    // );
  }

  get initialDate() {
    return this.batchForm?.get('startDate')?.value.format(' MMM DD, YYYY ');
  }

  get finalDate() {
    return this.batchForm?.get('endDate')?.value.format(' MMM DD, YYYY ');
  }

  public visibility(): void {
    this.visible = false;
  }

  public showDescription(): void {
    // Check if the textarea is empty and not focused
    if (!this.visible && this.batchForm?.controls.notes.value === '') {
      this.visible = true;
    }
  }

  public onCodeChange(): void {
    this.codeChanged = true;
    this.textVerified = false;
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

  public verifyCode(): void {
    const code = this.batchForm?.get('code')?.value.trim();
    if (code) {
      const codeInput = new CodeInput().bindInput(code);
      this.dataSubs.push(
        this.termService.verifyBatchCode(codeInput).subscribe((response) => {
          if (response.success) {
            this.batchForm?.get('codeVerified')?.setValue(true);
            this.codeChanged = false;
            this.textVerified = true;
            this.openSnackBar(
              this.translate.instant('BATCHES.BATCH_CODE_VERIFIED_SUCCESS'),
            );

            this.changeDetectorRef.detectChanges();
          } else {
            this.codeExists = true;
            this.batchForm?.get('codeVerified')?.setValue(null);
            if (response.error) {
              this.openSnackBar('BATCHES.CODE_ALREADY_EXISTS');
            }
          }
        }),
      );
    }
  }

  public openSnackBar(msg: string, duration: number = 5000) {
    if (msg)
      this.snackBar.open(
        this.translate.instant(msg),
        this.translate.instant('GLOBAL.CLOSE'),
        {
          duration: duration,
        },
      );
  }

  public ngOnDestroy() {
    this.clearDataSubs();
  }
}
