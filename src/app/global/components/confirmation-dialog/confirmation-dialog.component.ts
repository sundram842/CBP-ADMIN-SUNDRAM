import { Component, Inject, OnInit } from '@angular/core';
import {
  AbstractControl,
  UntypedFormBuilder,
  UntypedFormControl,
  UntypedFormGroup,
  Validators,
} from '@angular/forms';
import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { TranslateService } from '@ngx-translate/core';

@Component({
  selector: 'app-confirmation-dialog',
  templateUrl: './confirmation-dialog.component.html',
  styleUrls: ['./confirmation-dialog.component.scss'],
})
export class ConfirmationDialogComponent implements OnInit {
  commentForm: UntypedFormGroup = new UntypedFormGroup({});

  rejectionStage?: boolean = false;

  warningPopup?: boolean = false;

  acceptButtonClass = 'skip-now';

  rejectButtonClass = 'create-cls';

  constructor(
    @Inject(MAT_DIALOG_DATA) public data: any,
    private translate: TranslateService,
    private fb: UntypedFormBuilder,
    public dialogRef: MatDialogRef<ConfirmationDialogComponent>,
  ) {
    if (this.data.checkCircle) {
      this.acceptButtonClass = 'skip-now-ref';
      this.rejectButtonClass = 'create-cls-ref';
    }
  }

  ngOnInit(): void {
    this.rejectionComment();
  }

  initializingCommentForm() {
    this.commentForm = this.fb.group({
      comment: [''],
    });
  }

  get title() {
    if (this.data.context) {
      return this.translate.instant(this.data.title, {
        context: this.translate.instant(this.data.context),
      });
    } else {
      return this.translate.instant(this.data.title);
    }
  }

  get message() {
    if (this.data.message) return this.translate.instant(this.data?.message);
  }

  rejectionComment() {
    if (this.data.comment) {
      this.rejectionStage = true;
      this.initializingCommentForm();
    }
  }

  accept() {
    if (this.rejectionStage) {
      this.setValidations();
      if (this.commentForm.valid) {
        let data = { choice: true, comment: this.commentForm.value };
        this.dialogRef.close(data);
      }
    } else if (!this.rejectionStage) {
      this.dialogRef.close(true);
    }
  }

  reject() {
    this.dialogRef.close(false);
  }

  get comment(): UntypedFormControl {
    return this.commentForm.get('comment') as UntypedFormControl;
  }

  setValidations() {
    this.comment.setValidators([Validators.required]);
    this.comment.updateValueAndValidity();
  }

  getErrorMessage(control: AbstractControl) {
    if (control.errors && control.errors.required) {
      return this.translate.instant('VALIDATIONS.EMPLOYEE_REJECTION_COMMENT');
    }
  }
}
