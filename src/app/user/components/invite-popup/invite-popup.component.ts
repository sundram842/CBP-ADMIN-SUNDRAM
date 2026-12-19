import { Component, Inject } from '@angular/core';
import { CommonModule, CurrencyPipe } from '@angular/common';
import { SharedModule } from 'src/app/shared/shared.module';
import {
  GetUserProfileData,
  StudentSelectionService,
} from '../../data-providers/student-selection.service';
import { MatSnackBar } from '@angular/material/snack-bar';
import { environment } from 'src/environments/environment';
import { SelectMemberComponent } from 'src/app/global/components/select-member/select-member.component';
import { User } from '../../models/eligible-user';
import { Member } from '../../models/change-password-constants';
import { TranslateService } from '@ngx-translate/core';
import { Subscription } from 'rxjs';
import { MAT_DIALOG_DATA } from '@angular/material/dialog';

@Component({
  selector: 'app-invite-popup',
  standalone: true,
  imports: [CommonModule, SharedModule, SelectMemberComponent],
  templateUrl: './invite-popup.component.html',
  styleUrls: ['./invite-popup.component.scss'],
  providers: [CurrencyPipe],
})
export class InvitePopupComponent {
  public showError: boolean = false;

  public referralId!: User;

  public referralCode!: string;

  public referralCodeLoading: boolean = false;

  public memberReferralData?: User;

  public isButtonDisabled: boolean = false;

  private referralClaimValue: number = environment.referralClaim;

  public referralClaim = `<span>${this.currencyPipe.transform(
    this.referralClaimValue,
    'USD',
    'symbol',
    '1.0-0',
  )}</span>`;

  public member = Member;

  private memberReferralSub!: Subscription;

  constructor(
    private memberService: StudentSelectionService,
    private snackBar: MatSnackBar,
    private readonly translate: TranslateService,
    private currencyPipe: CurrencyPipe,
    @Inject(MAT_DIALOG_DATA) public memberId: string,
  ) {}

  ngOnInit() {
    if (this.memberId) {
      this.getMemberReferral(this.memberId);
    }
  }

  public getMemberReferral(id: string) {
    this.referralCodeLoading = true;
    this.memberReferralSub = this.memberService
      .getMemberReferral(id)
      .subscribe({
        next: (val: GetUserProfileData) => {
          if (val?.success && val?.user) {
            this.showError = false;
            this.memberReferralData = val?.user;
            this.referralCode = this.memberReferralData?.referralCode;
          } else {
            this.showError = true;
            this.snackBar.open(this.translate.instant('GLOBAL.ERROR'), 'OK', {
              duration: 3000,
            });
          }
          this.referralCodeLoading = false;
        },
        error(err) {
          console.log(err);
        },
      });
  }

  copyButton(): void {
    this.snackBar.open(this.translate.instant('INVITE.COPY_SNACKBAR'), 'OK', {
      duration: 3000,
    });
  }

  public reciveId(event: User) {
    this.referralId = event;
    this.getMemberReferral(this.referralId?.id);
  }

  public ngOnDestroy() {
    if (this.memberReferralSub) {
      this.memberReferralSub.unsubscribe();
    }
  }
}
