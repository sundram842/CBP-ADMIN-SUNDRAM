import { Component, Inject, OnDestroy } from '@angular/core';
import {
  AbstractControl,
  FormGroup,
  UntypedFormControl,
  UntypedFormGroup,
  ValidatorFn,
  Validators,
} from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { TranslateService } from '@ngx-translate/core';
import {
  CreateTermResponse,
  TermService,
} from '../../data-providers/term.service';
import { MatSnackBar } from '@angular/material/snack-bar';
import { TermFrequencyForm } from '../../models/constants';
import { Term } from '../../models/term.model';
import { SubscriptionBase } from 'src/app/global/utils/subscription-base';

@Component({
  selector: 'app-term-frequency-edit',
  templateUrl: './term-frequency-edit.component.html',
  styleUrls: ['./term-frequency-edit.component.scss'],
})
export class TermFrequencyEditComponent
  extends SubscriptionBase
  implements OnDestroy
{
  public termCode = 'Term01';

  public termName: string = 'Bollywood on Tuesday';

  public showError?: boolean;

  public errorMessage?: string;

  public termLoading?: boolean;

  public batchDeatails?: Term;

  public intervalDays!: number;

  public maxDate!: Date;

  public minDate!: Date;

  public title?: string;

  public termsLoading: boolean = false;

  public enableRecuurence: boolean = false;

  public enableOccurrence: boolean = false;

  public batchFrequencyForm!: FormGroup<TermFrequencyForm>;

  constructor(
    private readonly termService: TermService,
    private readonly translate: TranslateService,
    private readonly snackBar: MatSnackBar,
    private readonly dialogRef: MatDialogRef<TermFrequencyEditComponent>,
    @Inject(MAT_DIALOG_DATA) public readonly data: Term,
  ) {
    super();
  }

  public ngOnInit(): void {
    this.prepareForm();
  }

  private prepareForm(): void {
    this.batchFrequencyForm = new UntypedFormGroup({
      from: new UntypedFormControl(this.data.startDate ?? '', [
        Validators.required,
        this.dateRangeValidator(),
      ]),
      to: new UntypedFormControl(this.data.endDate ?? '', [
        Validators.required,
        this.dateRangeValidator(),
      ]),
    });
  }

  public getErrorMessage(
    control: AbstractControl,
    fieldLabel: string,
    fieldLabel2: string,
    afterBeforeDate: string,
  ): string {
    if (control?.errors && control?.errors?.required) {
      return this.translate.instant('FORM_VALIDATIONS.REQUIRED', {
        name: fieldLabel,
      });
    } else if (control?.errors && control?.errors?.dateRange) {
      return this.translate.instant('FORM_VALIDATIONS.DATERANGE', {
        name: fieldLabel,
        compareDate: fieldLabel2,
        timeline: afterBeforeDate,
      });
    } else if (control?.errors && control?.errors?.dateSame) {
      return this.translate.instant('FORM_VALIDATIONS.DATESAME');
    }
    return '';
  }

  dateRangeValidator(): ValidatorFn {
    return (control: AbstractControl): { [key: string]: any } | null => {
      const fromDate = control.parent?.get('from')?.value;
      const toDate = control.parent?.get('to')?.value;

      if (!fromDate || !toDate) {
        return null;
      }
      const parsedFromDate = new Date(fromDate);
      const parsedToDate = new Date(toDate);

      const fromYear = parsedFromDate.getFullYear();
      const fromMonth = parsedFromDate.getMonth();
      const fromDay = parsedFromDate.getDate();

      const toYear = parsedToDate.getFullYear();
      const toMonth = parsedToDate.getMonth();
      const toDay = parsedToDate.getDate();

      if (parsedFromDate > parsedToDate) {
        return { dateRange: true };
      }
      if (fromYear === toYear && fromMonth === toMonth && fromDay === toDay) {
        return { dateSame: true };
      }
      return null;
    };
  }

  public editTermFrequency(): void {
    this.termsLoading = true;
    const postBody = this.batchFrequencyForm.value;

    if (this.data.id) {
      this.dataSubs.push(
        this.termService.editTermFrequency(this.data.id, postBody).subscribe({
          next: (res: CreateTermResponse) => {
            if (res.success) {
              this.showError = false;
              if (res.message) {
                this.openSnackBar(res.message);
              }
              this.dialogRef.close(true);
            } else {
              this.batchFrequencyForm
                .get('from')
                ?.setErrors({ invalidDate: true });
              this.batchFrequencyForm
                .get('to')
                ?.setErrors({ invalidDate: true });
              this.showError = true;
              if (res?.error[0]?.additionalInfo?.conflictedBatches) {
                if (
                  res?.error[0]?.additionalInfo?.conflictedBatches?.length === 1
                ) {
                  this.title =
                    res?.error[0]?.additionalInfo?.conflictedBatches[0]?.title +
                    ' class';
                } else {
                  this.title = 'multiple classes';
                }
              }
              if (res?.error[0]?.additionalInfo?.conflictedTerms) {
                if (
                  res?.error[0]?.additionalInfo?.conflictedTerms?.length === 1
                ) {
                  this.title =
                    res?.error[0]?.additionalInfo?.conflictedTerms[0]?.title +
                    ' course';
                } else {
                  this.title = 'multiple courses';
                }
              }
              this.errorMessage = '';
            }
            this.termsLoading = false;
          },
          error: (err) => {
            console.error('Error occurred:', err);
          },
        }),
      );
    }
  }

  public clearInvalidDate() {
    this.batchFrequencyForm.get('from')?.setErrors(null);
    this.batchFrequencyForm.get('to')?.setErrors(null);
  }

  public get updatePlans() {
    if (this.batchFrequencyForm.valid && this.batchFrequencyForm.dirty) {
      return true;
    } else {
      return false;
    }
  }

  public updateDisableCondition() {
    return (
      this.batchFrequencyForm?.get('from')?.value ===
      this.batchFrequencyForm?.get('to')?.value
    );
  }

  private openSnackBar(msg: string, duration: number = 5000) {
    if (msg)
      this.snackBar.open(
        this.translate.instant(msg),
        this.translate.instant('GLOBAL.ok'),
        {
          duration: duration,
        },
      );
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

  public ngOnDestroy() {
    this.clearDataSubs();
  }
}
