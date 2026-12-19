import {
  Component,
  EventEmitter,
  Input,
  OnDestroy,
  Output,
  ViewChild,
} from '@angular/core';
import {
  AbstractControl,
  UntypedFormControl,
  UntypedFormGroup,
  Validators,
} from '@angular/forms';
import { TranslateService } from '@ngx-translate/core';
import { noWhitespaceValidator } from '../../../global/components/custom-validation/no-white-space-validator';
import {
  ChangePasswordResponse,
  StudentSelectionService,
} from '../../data-providers/student-selection.service';
import { MatSnackBar } from '@angular/material/snack-bar';

import { ActivatedRoute, Router } from '@angular/router';
import {
  PasswordFormContext,
  PasswordErrorMessage,
} from '../../models/change-password-constants';
import { SessionService } from '../../../global/services/session-service/session.service';
import { CommonModule } from '@angular/common';
import { SharedModule } from '../../../shared/shared.module';
import {
  LoginService,
  PasswordResponse,
} from '../../../global/services/forgot-service/forgot.service';
import { ErrorMessage } from '../../../global/services/forgot-constant';
import { PasswordFormComponent } from '../../../global/components/password-form/password-form.component';
import { SubscriptionBase } from 'src/app/global/utils/subscription-base';

@Component({
  selector: 'app-change-password',
  standalone: true,
  imports: [CommonModule, SharedModule, PasswordFormComponent],
  templateUrl: './change-password.component.html',
  styleUrls: ['./change-password.component.scss'],
})
export class ChangePasswordComponent
  extends SubscriptionBase
  implements OnDestroy
{
  public pageContext = PasswordFormContext;

  public currentPasswordHide?: boolean = true;

  public changePasswordHide?: boolean = true;

  public confirmPasswordHide?: boolean = true;

  public errMsg?: string;

  public rules: string[] = [
    this.translate.instant('CHANGE_PASSWORD.PASSWORD_SYMBOL'),
    this.translate.instant('CHANGE_PASSWORD.PASSWORD_LENGTH_INSTRUCTION'),
    this.translate.instant('CHANGE_PASSWORD.PASSWORD_CASE'),
  ];

  public userForm!: UntypedFormGroup;

  @Input({ required: false }) context!: PasswordFormContext;

  @Output() closeDialog = new EventEmitter();

  @ViewChild('passwordFormCmpt') passwordFormCmpt!: PasswordFormComponent;

  constructor(
    private readonly translate: TranslateService,
    private readonly userService: StudentSelectionService,
    private readonly snackBar: MatSnackBar,
    private readonly router: Router,
    private readonly sessionService: SessionService,
    private loginService: LoginService,
    private readonly matSnackBar: MatSnackBar,
    private activatedRoute: ActivatedRoute,
  ) {
    super();
  }

  ngOnInit() {
    this.prepareForm();
  }

  public prepareForm() {
    this.userForm = new UntypedFormGroup({
      oldPassword: new UntypedFormControl('', {
        validators: [
          Validators.required,
          Validators.minLength(8),
          Validators.pattern(
            '^(?=.*?[A-Z])(?=.*?[a-z])(?=.*?[0-9])(?=.*?[#?!@$%^&*-]).+',
          ),
          noWhitespaceValidator,
        ],
      }),
      password: new UntypedFormControl('', {
        validators: [
          Validators.required,
          Validators.minLength(8),
          Validators.pattern(
            '^(?=.*?[A-Z])(?=.*?[a-z])(?=.*?[0-9])(?=.*?[#?!@$%^&*-]).+',
          ),
          noWhitespaceValidator,
        ],
      }),
      confirmpassword: new UntypedFormControl('', {
        validators: [Validators.required, this.passwordMatchValidator],
      }),
    });
  }

  get f() {
    return this.userForm?.controls;
  }

  private passwordMatchValidator(
    control: AbstractControl,
  ): { [key: string]: boolean } | null {
    const password = control.root.get('password')?.value;
    const confirmPassword = control.root.get('confirmPassword')?.value;
    if (password !== confirmPassword) {
      return { passwordMismatch: true };
    }
    return null;
  }

  get enablePasswordBtn() {
    if (
      this.passwordFormCmpt?.userForm?.get('password')?.valid &&
      this.passwordFormCmpt?.userForm?.get('confirmPassword')?.valid
    ) {
      return true;
    } else {
      return false;
    }
  }

  private changePassword(): void {
    const oldPassword =
      this.passwordFormCmpt?.userForm?.get('oldPassword')?.value;
    const newPassword =
      this.passwordFormCmpt?.userForm?.get('confirmPassword')?.value;
    this.dataSubs.push(
      this.userService
        .changePassword(oldPassword, newPassword)
        .subscribe((res: ChangePasswordResponse) => {
          if (res.success && res?.passwordResponse) {
            const accessToken = res?.passwordResponse.tokens?.access?.token;
            const refreshToken = res?.passwordResponse.tokens?.refresh?.token;
            this.sessionService.storeTokenInLocalStorage(
              accessToken,
              refreshToken,
            );
            this.closeDialog.emit();
            if (res?.message) {
              this.openSnackBar(res?.message);
              // this.router.navigate(['/login']);
            }
            this.sessionService.postLogout();
            this.router.navigate(['/login']);
          } else {
            if (res?.message === PasswordErrorMessage.INVALID_PASSWORD) {
              this.openSnackBar(
                this.translate.instant('CHANGE_PASSWORD.PASSWORD_SAME_ERR'),
              );
            } else if (res?.message === PasswordErrorMessage.PASSWORD_MATCH) {
              this.openSnackBar(
                this.translate.instant(
                  'CHANGE_PASSWORD.OLD_PASSWORD_NOT_MATCH',
                ),
              );
            } else {
              this.openSnackBar(this.translate.instant('GLOBAL.ERROR'));
            }
          }
        }),
    );
  }

  public submitPassword() {
    if (this.context === PasswordFormContext.CHANGE_PASSWORD) {
      this.changePassword();
    } else {
      this.addNewPassword();
    }
  }

  public addNewPassword(): void {
    const password = this.passwordFormCmpt?.userForm?.get('password')?.value;
    const confirmPassword =
      this.passwordFormCmpt?.userForm?.get('confirmPassword')?.value;
    // this.passwordResetLoader = true;
    if (password && confirmPassword) {
      this.dataSubs.push(
        this.loginService
          .addNewPassword(
            password,
            confirmPassword,
            this.activatedRoute.snapshot.queryParams?.t,
          )
          .subscribe({
            next: (res: PasswordResponse) => {
              if (res?.success) {
                this.router.navigate(['/login']);
                this.matSnackBar.open(
                  this.translate.instant('FORGOT_PASSWORD.RESET_SUCCESS'),
                  'OK',
                  {
                    duration: 5000,
                  },
                );
              } else {
                if (ErrorMessage.INVALIDPASSWORD === res?.message) {
                  this.f.password.setErrors({ invalidPassword: true });
                } else if (ErrorMessage.OTPNOTVERIFIED === res?.message) {
                  this.router.navigate(['forgot-password/verify'], {
                    queryParams: {
                      t: this.activatedRoute.snapshot.queryParams?.t,
                    },
                    queryParamsHandling: 'merge',
                  });
                  this.matSnackBar.open(
                    this.translate.instant('FORGOT_PASSWORD.ENTER_OTP'),
                    'OK',
                    {
                      duration: 5000,
                    },
                  );
                } else if (ErrorMessage.PASSWORD_EXISTS === res?.message) {
                  // this.f.password.setErrors({ passwordExists: true });
                  this.passwordFormCmpt?.userForm
                    ?.get('password')
                    ?.setErrors({ passwordExists: true });
                  this.passwordFormCmpt.userForm.updateValueAndValidity();
                } else {
                  this.matSnackBar.open(
                    this.translate.instant('GLOBAL.ERROR'),
                    'OK',
                    {
                      duration: 5000,
                    },
                  );
                }
              }
            },
            error(err) {
              console.log(err);
            },
          }),
      );
    }
  }

  public openSnackBar(msg: string, duration: number = 5000) {
    if (msg)
      this.snackBar.open(msg, this.translate.instant('GLOBAL.ok'), {
        duration: duration,
      });
  }

  public ngOnDestroy() {
    this.clearDataSubs();
  }
}
