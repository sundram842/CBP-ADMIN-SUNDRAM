import { Component, Inject, OnDestroy } from '@angular/core';
import {
  FormGroup,
  UntypedFormControl,
  UntypedFormGroup,
  Validators,
} from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import {
  CreateTermResponse,
  TermService,
} from '../../data-providers/term.service';
import { MatSnackBar } from '@angular/material/snack-bar';
import { TranslateService } from '@ngx-translate/core';
import { TermInput } from '../../models/term-constants';
import { CancelTermForm, cancelReasons } from '../../models/constants';
import { SubscriptionBase } from 'src/app/global/utils/subscription-base';

@Component({
  selector: 'app-cancel-term',
  templateUrl: './cancel-term.component.html',
  styleUrls: ['./cancel-term.component.scss'],
})
export class CancelTermComponent extends SubscriptionBase implements OnDestroy {
  public showError?: boolean;

  public errorMessage?: string;

  public reasons: TermInput[] = cancelReasons;

  public termId?: number;

  public cancelTermForm!: FormGroup<CancelTermForm>;

  constructor(
    private readonly termService: TermService,
    private readonly translate: TranslateService,
    private readonly snackBar: MatSnackBar,
    private readonly dialogRef: MatDialogRef<CancelTermComponent>,

    @Inject(MAT_DIALOG_DATA) public readonly data: number,
  ) {
    super();
  }

  public ngOnInit(): void {
    this.prepareForm();
  }

  private prepareForm(): void {
    this.cancelTermForm = new UntypedFormGroup({
      cancelReason: new UntypedFormControl('', [Validators.required]),
      cancelNote: new UntypedFormControl(''),
    });
  }

  public termCancel(): void {
    const termId = this.data;
    const postBody = this.cancelTermForm.value;
    this.dataSubs.push(
      this.termService.cancelTerm(termId, postBody).subscribe({
        next: (res: CreateTermResponse) => {
          if (res.success) {
            this.showError = false;
            if (res.message) {
              this.openSnackBar(res.message);
            }
            this.dialogRef.close();
          } else {
            this.showError = true;
            this.errorMessage = '';
          }
        },
      }),
    );
  }

  private openSnackBar(msg: string, duration: number = 5000) {
    if (msg)
      this.snackBar.open(
        this.translate.instant(msg),
        this.translate.instant('GLOBAL.OK'),
        {
          duration: duration,
        },
      );
  }

  ngOnDestroy(): void {
    this.clearDataSubs();
  }
}
