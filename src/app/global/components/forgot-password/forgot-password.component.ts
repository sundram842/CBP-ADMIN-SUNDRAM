import {
  ChangeDetectorRef,
  Component,
  OnDestroy,
  ViewChild,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { SharedModule } from 'src/app/shared/shared.module';
import { environment } from 'src/environments/environment';
import {
  AbstractControl,
  FormControl,
  UntypedFormControl,
  UntypedFormGroup,
  Validators,
} from '@angular/forms';
import { noWhitespaceValidator } from 'src/app/global/components/custom-validation/no-white-space-validator';
import {
  LoginService,
  PasswordResponse,
} from '../../services/forgot-service/forgot.service';
import { ActivatedRoute, Router } from '@angular/router';
import { ErrorMessage } from '../../services/forgot-constant';
import { RouterName } from '../../services/forgot-constant';
import { NgOtpInputComponent, NgOtpInputModule } from 'ng-otp-input';
import { MatSnackBar } from '@angular/material/snack-bar';
import { TranslateService } from '@ngx-translate/core';
import { PasswordFormContext } from 'src/app/user/models/change-password-constants';
import { ChangePasswordComponent } from 'src/app/user/components/change-password/change-password.component';
import { SubscriptionBase } from '../../utils/subscription-base';
import { SessionService } from '../../services/session-service/session.service';
@Component({
  selector: 'app-forgot-password',
  standalone: true,
  imports: [
    CommonModule,
    SharedModule,
    NgOtpInputModule,
    ChangePasswordComponent,
  ],
  templateUrl: './forgot-password.component.html',
  styleUrls: ['./forgot-password.component.scss'],
})
export class ForgotPasswordComponent
  extends SubscriptionBase
  implements OnDestroy
{
  public userForm!: UntypedFormGroup;

  public readonly backGroundIMage = environment.loginpageBackground;

  public passwordResetLoader: boolean = false;

  public isEmailVisible: boolean = true;

  public isOtpVisible: boolean = false;

  public isPasswordVisible: boolean = false;

  public userEmail?: string;

  public isUserRegistered?: boolean;

  public showError?: boolean;

  public token?: string;

  public pageContext = PasswordFormContext;

  public seconds?: number;

  public isShowSeconds: boolean = false;

  public isResendShow: boolean = true;

  @ViewChild(NgOtpInputComponent, { static: false })
  ngOtpInput?: NgOtpInputComponent;

  constructor(
    private loginService: LoginService,
    private sessionService: SessionService,
    private router: Router,
    private activatedRoute: ActivatedRoute,
    private readonly matSnackBar: MatSnackBar,
    private readonly translate: TranslateService,
    private cdr: ChangeDetectorRef,
  ) {
    super();
    const { email } = window.history.state;
    this.userEmail = email;
  }

  ngOnInit(): void {
    this.prepareForm();
    const currentRoute = this.activatedRoute.snapshot;
    if (!!currentRoute.params?.step && !this.userEmail) {
      this.router.navigate(['/forgot-password']);
    }
    if (
      currentRoute.params?.step === RouterName.OTP &&
      this.activatedRoute.snapshot.queryParams?.t
    ) {
      this.isEmailVisible = false;
      this.isOtpVisible = true;
      this.isPasswordVisible = false;
      this.sessionService.removeChangePasswordToken();
    } else if (
      currentRoute.routeConfig?.path === RouterName.PASSWORD &&
      this.activatedRoute.snapshot.queryParams?.t
    ) {
      this.isEmailVisible = false;
      this.isOtpVisible = false;
      this.isPasswordVisible = true;
    }
  }

  public prepareForm() {
    this.userForm = new UntypedFormGroup({
      email: new UntypedFormControl('', {
        nonNullable: true,
        validators: [
          Validators.required,
          Validators.email,
          noWhitespaceValidator,
          Validators.pattern(/^[a-zA-Z0-9._-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,4}$/),
        ],
      }),
      otp: new UntypedFormControl('', {
        validators: [Validators.required, this.checkOtpLength],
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
    const confirmPassword = control.root.get('confirmpassword')?.value;
    if (password !== confirmPassword) {
      return { passwordMismatch: true };
    }
    return null;
  }

  private checkOtpLength(
    control: AbstractControl,
  ): { [key: string]: boolean } | null {
    const otp = control.value;
    if (otp && otp.length === 5) {
      return null;
    } else {
      return { otpLength: true };
    }
  }

  get otpControl(): FormControl | null {
    return this.userForm.get('otp') as FormControl;
  }

  get enablePasswordBtn() {
    if (
      this.userForm.get('password')?.valid &&
      this.userForm.get('confirmpassword')?.valid
    ) {
      return true;
    } else {
      return false;
    }
  }

  private startTimer() {
    const timerInterval = 1000;
    const timer = setInterval(() => {
      if (this.seconds) {
        this.seconds--;
      }
      if (this.seconds === 0) {
        this.timerExpired();
        clearInterval(timer);
      }
    }, timerInterval);
  }

  private timerExpired() {
    this.isResendShow = true;
    this.isShowSeconds = false;
  }

  public resetPassword(reSend: boolean): void {
    //this.passwordResetLoader = true;
    let email = this.userForm.get('email')?.value;
    if (reSend) {
      email = this.userEmail;
      this.seconds = 30;
      this.isShowSeconds = true;
      this.startTimer();
      this.ngOtpInput?.setValue('');
      this.userForm.get('otp')?.setValue('');
      this.isResendShow = false;
    }
    if (email) {
      this.dataSubs.push(
        this.loginService.resetPassword(email).subscribe({
          next: (res: PasswordResponse) => {
            if (res?.success && res?.token) {
              this.showError = false;
              this.sessionService.setChangePasswordToken(res.token);
              this.router.navigate(['forgot-password/verify'], {
                queryParams: { t: res?.token },
                queryParamsHandling: 'merge',
                state: { email },
              });
            } else {
              if (ErrorMessage.INVALIDEMAIL === res?.message) {
                this.f.email.setErrors({ invalidEmail: true });
              } else {
                this.matSnackBar.open(
                  this.translate.instant('GLOBAL.ERROR'),
                  'OK',
                  {
                    duration: 5000,
                  },
                );
              }

              this.showError = true;
            }
            this.passwordResetLoader = false;
          },
          error(err: any) {
            console.log(err);
          },
        }),
      );
    }
  }

  public verificationCode(): void {
    const otp = this.userForm.get('otp')?.value;
    const email = this.userEmail;
    this.passwordResetLoader = true;
    if (otp) {
      this.dataSubs.push(
        this.loginService
          .verificationCode(
            otp,
            email ?? '',
            this.activatedRoute.snapshot.queryParams?.t,
          )
          .subscribe({
            next: (res: PasswordResponse) => {
              if (res?.success) {
                this.showError = false;
                this.router.navigate(['/set-password'], {
                  queryParams: {
                    t: this.activatedRoute.snapshot.queryParams?.t,
                  },
                  state: { email },
                });
              } else {
                if (ErrorMessage.INVALIDOTP === res.message) {
                  this.f.otp.setErrors({ invalidOTP: true });
                  this.router.navigate(['forgot-password/verify'], {
                    queryParams: {
                      t: this.activatedRoute.snapshot.queryParams?.t,
                    },
                    state: { email },
                  });
                } else if (
                  ErrorMessage.OTP_EXPIRED === res.message ||
                  ErrorMessage.JWT_EXPIRED === res.message
                ) {
                  this.f.otp.setErrors({ expiredOTP: true });
                } else {
                  this.matSnackBar.open(
                    this.translate.instant('GLOBAL.ERROR'),
                    'OK',
                    {
                      duration: 5000,
                    },
                  );

                  this.showError = true;
                }
              }
              this.passwordResetLoader = false;
            },
            error(err: any) {
              console.log(err);
            },
          }),
      );
    }
  }

  public addNewPassword(): void {
    const password = this.userForm.get('password')?.value;
    const confirmPassword = this.userForm.get('confirmpassword')?.value;
    this.passwordResetLoader = true;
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
                this.showError = false;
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
                    state: { email: this.userEmail },
                  });
                  this.matSnackBar.open(
                    this.translate.instant('FORGOT_PASSWORD.ENTER_OTP'),
                    'OK',
                    {
                      duration: 5000,
                    },
                  );
                } else {
                  this.matSnackBar.open(
                    this.translate.instant('GLOBAL.ERROR'),
                    'OK',
                    {
                      duration: 5000,
                    },
                  );
                }
                this.showError = true;
              }
              this.passwordResetLoader = false;
            },
            error(err: any) {
              console.log(err);
            },
          }),
      );
    }
  }

  public navigateToLogin(): void {
    this.router.navigate(['/login']);
  }

  public ngOnDestroy() {
    this.clearDataSubs();
  }
}
