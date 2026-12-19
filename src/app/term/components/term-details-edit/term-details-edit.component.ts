import { Component, Inject, OnDestroy } from '@angular/core';
import {
  AbstractControl,
  FormGroup,
  UntypedFormControl,
  UntypedFormGroup,
  Validators,
} from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { TranslateService } from '@ngx-translate/core';
import {
  CreateTermResponse,
  TermService,
} from '../../data-providers/term.service';
import { CreateTerm } from '../../models/createTerm';
import { MatSnackBar } from '@angular/material/snack-bar';
import { TermDetailForm } from '../../models/constants';
import { Term } from '../../models/term.model';
import { SubscriptionBase } from 'src/app/global/utils/subscription-base';
import { onlyWhitespaceValidator } from 'src/app/global/components/custom-validation/no-white-space-validator';

@Component({
  selector: 'app-term-details-edit',
  templateUrl: './term-details-edit.component.html',
  styleUrls: ['./term-details-edit.component.scss'],
})
export class TermDetailsEditComponent
  extends SubscriptionBase
  implements OnDestroy
{
  public showError?: boolean;

  public errorMessage?: string;

  public termLoading?: boolean;

  public batchDeatails?: Term;

  public termDetailForm!: FormGroup<TermDetailForm>;

  constructor(
    private readonly termService: TermService,
    private readonly translate: TranslateService,
    private readonly snackBar: MatSnackBar,
    private readonly dialogRef: MatDialogRef<TermDetailsEditComponent>,
    @Inject(MAT_DIALOG_DATA) public readonly data: Term,
  ) {
    super();
  }

  public ngOnInit(): void {
    this.prepareForm();
  }

  private prepareForm(): void {
    this.termDetailForm = new UntypedFormGroup({
      title: new UntypedFormControl(this.data?.title ?? '', [
        Validators.required,
        Validators.maxLength(30),
        onlyWhitespaceValidator,
      ]),
      notes: new UntypedFormControl(this.data.description ?? '', [
        Validators.required,
        Validators.maxLength(300),
        onlyWhitespaceValidator,
      ]),
      // tags: new UntypedFormControl('', [Validators.required]),
    });
  }

  public getErrorMessage(control: AbstractControl, fieldLabel: string): void {
    if (control?.errors && control?.errors?.required) {
      return this.translate.instant('FORM_VALIDATIONS.REQUIRED', {
        name: fieldLabel,
      });
    } else if (control?.errors && control?.errors?.maxlength) {
      return this.translate.instant('VALIDATIONS.MAX_LENGTH_TITLE', {
        title: fieldLabel,
        maxLength: control?.errors?.maxlength?.requiredLength,
      });
    } else if (control?.errors && control?.errors?.min) {
      return this.translate.instant('VALIDATIONS.MIN_VALUE_CURRENCY', {
        minimumValue: control?.errors?.min?.min,
      });
    } else if (control?.errors && control?.errors?.pattern) {
      return this.translate.instant('FORM_VALIDATION.PATTERN', {
        name: fieldLabel,
      });
    } else if (control.errors && control.errors.whitespace) {
      return this.translate.instant('FORM_VALIDATIONS.LEADING_WHITE_SPACES');
    }
    return;
  }

  public selectedTag(event: string[]): void {
    this.termDetailForm?.get('tags')?.patchValue(event);
  }

  public editTermDetails(): void {
    const postBody = this.termDetailForm.value;
    const formData = CreateTerm.BindForm(postBody, this.data.payCycle);
    if (this.data.id) {
      this.dataSubs.push(
        this.termService.editTermDetails(this.data?.id, formData).subscribe({
          next: (res: CreateTermResponse) => {
            if (res.success) {
              this.showError = false;
              if (res.message) {
                this.openSnackBar(res.message);
              }
              this.dialogRef.close(true);
            } else {
              this.showError = true;
              this.errorMessage = '';
            }
          },
        }),
      );
    }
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

  public get updatePlans() {
    if (this.termDetailForm.valid && this.termDetailForm.dirty) {
      return true;
    } else {
      return false;
    }
  }

  public ngOnDestroy() {
    this.clearDataSubs();
  }
}
