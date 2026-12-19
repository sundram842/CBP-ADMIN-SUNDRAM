import { Component, Inject } from '@angular/core';
import {
  AbstractControl,
  FormGroup,
  UntypedFormControl,
  UntypedFormGroup,
  Validators,
} from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { MatSnackBar } from '@angular/material/snack-bar';
import { TranslateService } from '@ngx-translate/core';
import { onlyWhitespaceValidator } from 'src/app/global/components/custom-validation/no-white-space-validator';
import { SubscriptionBase } from 'src/app/global/utils/subscription-base';
import { ClassUpdatesForm } from 'src/app/term/models/constants';
import {
  ClassDetailResponse,
  ClassService,
  PostClassCommentsResponse,
} from '../../services/class.service';
import { ClassCommentsForm } from '../../models/class-comments-update.model';
import { ClassStatusEnum, Session } from '../../models/class.model';
import { PostComments } from '../../models/class-constant';

export interface ClassDetails {
  instructorId: string;
  classId: number;
}
@Component({
  selector: 'app-post-class-updates-form',
  templateUrl: './post-class-updates-form.component.html',
  styleUrls: ['./post-class-updates-form.component.scss'],
})
export class PostClassUpdatesFormComponent extends SubscriptionBase {
  public classUpdatesForm!: FormGroup<ClassUpdatesForm>;

  public showError: boolean = false;

  public loader: boolean = false;

  public classDetails!: Session;

  public classAction = ClassStatusEnum;

  public errorMessage?: string;

  constructor(
    private readonly translate: TranslateService,
    private readonly classService: ClassService,
    private readonly snackBar: MatSnackBar,
    private readonly dialogRef: MatDialogRef<PostClassUpdatesFormComponent>,
    @Inject(MAT_DIALOG_DATA) public readonly data: ClassDetails,
  ) {
    super();
  }

  public ngOnInit(): void {
    this.getClassDetails();
    this.prepareForm();
  }

  private prepareForm(): void {
    this.classUpdatesForm = new UntypedFormGroup({
      subject: new UntypedFormControl('', [
        Validators.required,
        Validators.maxLength(30),
        onlyWhitespaceValidator,
      ]),
      comment: new UntypedFormControl('', [
        Validators.required,
        Validators.maxLength(300),
        onlyWhitespaceValidator,
      ]),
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
    } else if (control?.errors && control?.errors?.whitespace) {
      return this.translate.instant('FORM_VALIDATIONS.LEADING_WHITE_SPACES');
    }
    return;
  }

  private getClassDetails(): void {
    this.loader = true;
    this.dataSubs.push(
      this.classService
        .getClassDetails(this.data.classId)
        .subscribe((response: ClassDetailResponse) => {
          if (response?.success && response?.session) {
            this.classDetails = response?.session;
          } else {
            this.openSnackBar(response?.message ?? 'GLOBAL.ERROR');
          }
          this.loader = false;
        }),
    );
  }

  public postClassComment(): void {
    this.loader = true;
    const postBody = this.classUpdatesForm.value;
    const formData = ClassCommentsForm.bindFormData(postBody, this.data);
    this.dataSubs.push(
      this.classService.postClassComment(formData).subscribe({
        next: (res: PostClassCommentsResponse) => {
          if (res?.success) {
            this.showError = false;
            this.openSnackBar('CLASS_UPDATES.COMMENTS_POSTED_SUCCESSFULLY');
            this.dialogRef.close(true);
          } else {
            this.showError = true;
            switch (res?.message) {
              case PostComments.ERROR_CLASS_STUDENTS_NOT_FOUND:
                this.errorMessage = this.translate.instant(
                  'CLASSES.ERROR.ERROR_CLASS_STUDENTS_NOT_FOUND',
                );
                break;
              default:
                this.errorMessage = this.translate.instant('GLOBAL.ERROR');
            }
            if (this.errorMessage) {
              this.openSnackBar(this.errorMessage);
            }
          }
        },
      }),
    );
    this.loader = false;
    this.dialogRef.close(true);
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
}
