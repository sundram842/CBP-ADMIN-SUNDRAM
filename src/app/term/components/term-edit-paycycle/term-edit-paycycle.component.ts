import { Component, Inject, OnDestroy } from '@angular/core';
import {
  UntypedFormControl,
  UntypedFormGroup,
  Validators,
} from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import {
  CreateTermResponse,
  TermService,
} from '../../data-providers/term.service';
import { TranslateService } from '@ngx-translate/core';
import { Term } from '../../models/term.model';
import { MatSnackBar } from '@angular/material/snack-bar';
import { TermInput } from '../../models/term-constants';
import { termPayCycle } from '../../models/constants';
import { SubscriptionBase } from 'src/app/global/utils/subscription-base';

@Component({
  selector: 'app-term-edit-paycycle',
  templateUrl: './term-edit-paycycle.component.html',
  styleUrls: ['./term-edit-paycycle.component.scss'],
})
export class TermEditPaycycleComponent
  extends SubscriptionBase
  implements OnDestroy
{
  public termCode = 'Term01';

  public showError?: boolean;

  public errorMessage?: string;

  public termLoading?: boolean;

  public batchDeatails?: Term;

  public payCycleForm!: UntypedFormGroup;

  public payCycleData: TermInput[] = termPayCycle;

  constructor(
    private readonly termService: TermService,
    private readonly translate: TranslateService,
    private readonly snackBar: MatSnackBar,
    private readonly dialogRef: MatDialogRef<TermEditPaycycleComponent>,

    @Inject(MAT_DIALOG_DATA) public readonly data: Term,
  ) {
    super();
  }

  public ngOnInit(): void {
    this.prepareForm();
  }

  private prepareForm() {
    this.payCycleForm = new UntypedFormGroup({
      pay: new UntypedFormControl(this.data.payCycle ?? '', [
        Validators.required,
      ]),
    });
  }

  public editPayCycle() {
    let postBody = this.payCycleForm.value;
    if (this.data.id) {
      this.dataSubs.push(
        this.termService.editTermPayCycle(this.data.id, postBody).subscribe({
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

  public ngOnDestroy() {
    this.clearDataSubs();
  }
}
