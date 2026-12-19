import { Component, OnDestroy, OnInit, ViewChild } from '@angular/core';
import {
  FormGroup,
  Validators,
  FormControl,
  UntypedFormGroup,
  UntypedFormControl,
} from '@angular/forms';
import { TranslateService } from '@ngx-translate/core';
import { UserForm, UserFormDetails } from '../../models/logindetails';
import { environment } from 'src/environments/environment';
import { BreakpointObserver } from '@angular/cdk/layout';
import {
  LoginService,
  PostEmailResponse,
  PostLoginResponse,
} from '../../data-providers/login.service';
import { MatSnackBar } from '@angular/material/snack-bar';
import { Router } from '@angular/router';
import { ErrorMessage, RegisterSource } from '../../models/login-constant';
import { MatDialog, MatDialogRef } from '@angular/material/dialog';
import { SessionService } from 'src/app/global/services/session-service/session.service';
import { SubscriptionBase } from 'src/app/global/utils/subscription-base';
import { AuthenticationService } from 'src/app/core/services/authentication.service';
import { EmployeeRole } from 'src/app/employee/models/employee-constant';
const mediaQuery = '(max-width: 1024px)';
@Component({
  selector: 'app-login',
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.scss'],
})
export class LoginComponent
  extends SubscriptionBase
  implements OnInit, OnDestroy
{
  public readonly partnerLogo = environment.partnerLogo;

  public readonly backGroundIMage = environment.loginpageBackground;

  public readonly appleicon = environment.socialLoginIcons.apple;

  public readonly facebook = environment.socialLoginIcons.facebook;

  public readonly googleIcon = environment.socialLoginIcons.google;

  public passworduserform!: FormGroup<UserFormDetails>;

  public PuserForm!: FormGroup;

  public passwordPopup: boolean = false;

  public userForm!: UntypedFormGroup;

  public showError?: boolean;

  public formData?: UserForm;

  public errorMessage?: string;

  public email?: string;

  public displayEmail?: string;

  public frgotPassword: boolean = false;

  public isUsernameIncorrect: boolean = false;

  public isPasswordIncorrect: boolean = false;

  public passwordHide?: boolean = true;

  public loginLoader?: boolean = false;

  private employeeRole = EmployeeRole;

  passwordForm!: UntypedFormGroup;

  @ViewChild('signupConfirm') signupConfirmPopup: any;

  signupConfirmDialogRef?: MatDialogRef<unknown, boolean>;

  constructor(
    private translate: TranslateService,
    private breakpointObserver: BreakpointObserver,
    private readonly loginService: LoginService,
    private router: Router,
    private readonly snackBar: MatSnackBar,
    private readonly dialog: MatDialog,
    private readonly sessionService: SessionService,
    private readonly authenticationService: AuthenticationService,
  ) {
    super();
  }

  hide = true;

  ngOnInit(): void {
    this.sessionService.clearLocalStorage();
    this.prepareForm();
    this.forgotusername(this.PuserForm);
    // this.getBackGroundImage();
  }

  private getBackGroundImage() {
    const loginContainers = document.getElementsByClassName('loginSection');
    if (loginContainers.length === 0) {
      console.error('No elements with class "logincontainer" found.');
      return;
    }
    const loginContainer = loginContainers[0] as HTMLElement;
    this.dataSubs.push(
      this.breakpointObserver.observe([mediaQuery]).subscribe((state) => {
        if (state.matches) {
          loginContainer.style.backgroundImage = 'none';
        } else {
          loginContainer.style.backgroundImage = `url('${this.backGroundIMage}')`;
        }
      }),
    );
  }

  private forgotusername(userData: any) {
    this.PuserForm = new FormGroup({
      Pusername: new FormControl(
        userData && userData.Pusername ? userData.Pusername : '',
        {
          validators: [
            Validators.required,
            Validators.minLength(3),
            Validators.maxLength(250),
          ],
        },
      ),
    });
  }

  private prepareForm(): void {
    this.userForm = new UntypedFormGroup({
      email: new UntypedFormControl('', {
        nonNullable: true,
        validators: [
          Validators.required,
          Validators.email,
          Validators.pattern(/^[a-zA-Z0-9._-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,4}$/),
        ],
      }),
    });
    this.passwordForm = new UntypedFormGroup({
      password: new UntypedFormControl('', {
        nonNullable: true,
        validators: [
          Validators.required,
          Validators.minLength(8),
          Validators.pattern(
            '^(?=.*?[A-Z])(?=.*?[a-z])(?=.*?[0-9])(?=.*?[#?!@$%^&*-]).+',
          ),
        ],
      }),
    });
  }

  public get f() {
    return this.userForm?.controls;
  }

  public get passwordCnt() {
    return this.passwordForm.controls;
  }

  public forgotPassword() {
    this.frgotPassword = true;
    this.router.navigate(['/forgot-password']);
  }

  public backtomain() {
    this.frgotPassword = false;
  }

  public displayMailPopup() {
    this.passwordPopup = false;
  }

  public checkEmail() {
    this.loginLoader = true;

    this.email = this.userForm?.get('email')?.value;
    this.displayEmail = this.email?.toLowerCase();
    const postBody = this.userForm.value;
    this.formData = UserForm.bindFormData(postBody);
    // this.passwordPopup=true;
    if (this.formData) {
      this.dataSubs.push(
        this.loginService.checkEmail(this.formData).subscribe({
          next: (response: PostEmailResponse) => {
            if (response.success) {
              this.passwordPopup = true;
            } else {
              this.showError = true;
              this.errorMessage = response.message;
              // if (this.email) {
              //   this.sessionService.setEmail(this.email);
              // }
              this.openSignupConfirm();
              //this.router.navigate(['/login/onboarding']);
            }
            this.loginLoader = false;
          },
          error(e) {
            console.log(e);
          },
        }),
      );
    }
  }

  private openSignupConfirm(): void {
    // this.signupConfirmDialogRef = this.dialog.open(this.signupConfirmPopup, {
    //   width: '450px',
    //   panelClass: ['custommodal', 'clearCartPopup'],
    //   disableClose: true,
    // });

    // this.signupConfirmDialogRef.afterClosed().subscribe((choice) => {
    //   if (choice) {
    //     this.navigateToSignup(registerSource);
    //   }
    // });
    this.userForm.get('email')?.setErrors({ invalidEmail: true });
  }

  public dialogClose(status: boolean): void {
    this.signupConfirmDialogRef?.close(status);
  }

  public loginUser() {
    //this.email=this.userForm.get('password')?.value;
    this.loginLoader = true;
    if (this.userForm?.value) {
      const postBody = this.userForm.value;
      postBody.password = this.passwordForm.get('password')?.value;
      this.passwordPopup = true;
      if (postBody) {
        this.dataSubs.push(
          this.loginService.loginUser(postBody).subscribe({
            next: (response: PostLoginResponse) => {
              if (response.success) {
                const sessionData = response?.data?.tokens;
                const jwtToken = sessionData?.access?.token;
                const refreshToken = sessionData?.refresh?.token;
                const changePasswordToken =
                  sessionData?.employeeSetPasswordToken?.token;
                if (jwtToken) localStorage.setItem('atk', jwtToken);
                if (refreshToken) localStorage.setItem('rtk', refreshToken);
                if (changePasswordToken) {
                  localStorage.setItem('ctk', changePasswordToken);
                  this.passwordPopup = true;
                  this.router.navigate(['/set-password'], {
                    queryParams: { t: changePasswordToken },
                    queryParamsHandling: 'merge',
                  });
                } else {
                  this.getUserDetails();
                }
              } else {
                this.showError = true;
                if (
                  response.message === ErrorMessage.INVALID_EMAIL ||
                  response.message === ErrorMessage.INVALID_PASSWORD ||
                  response.message === ErrorMessage.INVALID_INPUT_FORMAT
                ) {
                  this.passwordCnt.password.setErrors({ invalid: true });
                } else {
                  this.snackBar.open(
                    this.translate.instant('GLOBAL.SOMETHING_WENT_WRONG'),
                    this.translate.instant('ok'),
                    { duration: 5000 },
                  );
                }
                //this.errorMessage = response.message;
              }
              this.loginLoader = false;
            },
          }),
        );
      }
    }
  }

  private getUserDetails() {
    this.authenticationService
      .getUserDetails()
      .then((res) => {
        if (res.success && res.user) {
          if (res?.user?.role) localStorage.setItem('role', res.user.role);
          if (res?.user?.location)
            localStorage.setItem('user-location', String(res.user.location));
          if (
            res?.user?.role === this.employeeRole.TENANT_OPERATOR &&
            !res?.user?.location
          ) {
            this.router.navigateByUrl('/pending-assignment');
          } else {
            this.router.navigateByUrl('/terms');
          }
        }
      })
      .catch(() => {});
  }

  private navigateToSignup(registerSource: RegisterSource) {
    this.router.navigate(['/signup'], {
      state: { email: this.email, registerSource },
    });
  }

  public emailDisableCondition() {
    if (this.userForm?.get('email')?.invalid) {
      return true;
    } else {
      return false;
    }
  }

  public passwordDisableCondition() {
    if (this.passwordForm?.get('password')?.invalid) {
      return true;
    } else {
      return false;
    }
  }

  public ngOnDestroy() {
    this.clearDataSubs();
  }
}
