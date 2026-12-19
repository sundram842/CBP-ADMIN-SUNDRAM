import { Component, Inject, ViewChild } from '@angular/core';
import {
  AbstractControl,
  UntypedFormControl,
  UntypedFormGroup,
  Validators,
} from '@angular/forms';
import {
  AddEmployeeApiErrors,
  EmployeeRole,
  FormStatus,
  Status,
  titles,
} from '../../models/employee-constant';
//import { Employee } from '../../models/employee';
import { TranslateService } from '@ngx-translate/core';
import { onlyWhitespaceValidator } from 'src/app/global/components/custom-validation/no-white-space-validator';
import {
  EmployeeDetailsResponse,
  EmployeeService,
  RegisterEmployeeResponse,
} from '../../services/employee.service';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { MatSnackBar } from '@angular/material/snack-bar';
import { Employee, EmployeeData, UpdateEmployee } from '../../models/employee';
import { Subscription } from 'rxjs';
import { LookupData } from 'src/app/global/models/global-constants';
import { SubscriptionBase } from 'src/app/global/utils/subscription-base';
import { MatStepper } from '@angular/material/stepper';
import moment from 'moment';
import { AuthenticationService } from 'src/app/core/services/authentication.service';
import { User } from 'src/app/user/models/eligible-user';
export interface Gender {
  value: string;
  label: string;
}
export interface Role {
  value: string;
  label: string;
}

@Component({
  selector: 'app-add-employee-popup',
  templateUrl: './add-employee-popup.component.html',
  styleUrls: ['./add-employee-popup.component.scss'],
})
export class AddEmployeePopupComponent extends SubscriptionBase {
  public employeeForm!: UntypedFormGroup;

  public roles: Role[] = [
    { label: 'Tenant Instructor', value: EmployeeRole.TENANT_INSTRUCTOR },
    { label: 'Tenant Operator', value: EmployeeRole.TENANT_OPERATOR },
  ];

  public genders: Gender[] = [
    { value: 'male', label: 'Male' },
    { value: 'female', label: 'Female' },
  ];

  public loader!: boolean;

  public employeeDetails!: Employee;

  public formStatus = FormStatus;

  public employeeSub!: Subscription;

  public updateEmployeeSub!: Subscription;

  stateOptions: LookupData[] = [];

  public summaryData?: Employee;

  public address?: string;

  public location?: string;

  public role = EmployeeRole;

  public titles = titles;

  public employeeStatus = Status;

  public dateOfJoinMaxDate!: Date;

  public user?: User;

  public UserRole?: string;

  @ViewChild('stepper') private stepper?: MatStepper;

  public errorMessage?: string;

  constructor(
    private translateService: TranslateService,
    private employeeService: EmployeeService,
    private dialogRef: MatDialogRef<AddEmployeePopupComponent>,
    private snackBar: MatSnackBar,
    @Inject(MAT_DIALOG_DATA) public readonly employee: EmployeeData,
    private authenticationService: AuthenticationService,
  ) {
    super();
    translateService.setDefaultLang('en');

    translateService.use('en');
  }

  public maxDate!: Date;

  ngOnInit(): void {
    this.getStates();
    this.maxDate = moment().subtract(14, 'years').toDate();
    this.dateOfJoinMaxDate = moment().subtract(0, 'day').toDate();
    if (this.employee?.formStatus === FormStatus.UPDATE) {
      this.getEmployeeDetail();
    } else {
      this.prepareForm();
    }
    this.getUserDetails();
  }

  getUserDetails() {
    this.authenticationService
      .getUserDetails()
      .then((res) => {
        if (res.success && res.user) {
          this.UserRole = res?.user?.role;
        }
      })
      .catch(() => {});
  }

  public getEmployeeDetail() {
    this.loader = true;
    this.employeeSub = this.employeeService
      .getEmployeeDetails(this.employee.employeeId)
      .subscribe({
        next: (res: EmployeeDetailsResponse) => {
          if (res.success && res.response) {
            this.employeeDetails = res.response;
            this.prepareForm();
            this.employeeForm.markAllAsTouched();
            this.employeeForm.markAsPristine();
          } else {
            this.snackBar.open(
              this.translateService.instant('GLOBAL.ERROR'),
              this.translateService.instant('GLOBAL.ok'),
              { duration: 5000 },
            );
          }
          this.loader = false;
        },
        error: (e) => {
          console.log(e);
          throw e;
        },
      });
  }

  private prepareForm() {
    this.employeeForm = new UntypedFormGroup({
      title: new UntypedFormControl(this.employeeDetails?.title ?? '', [
        Validators.required,
      ]),
      email: new UntypedFormControl(this.employeeDetails?.email ?? '', [
        Validators.required,
        Validators.email,
        Validators.pattern(/^[a-zA-Z0-9._-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,4}$/),
      ]),
      contactNumber: new UntypedFormControl(
        this.employeeDetails?.contactNumber ?? '',
        [Validators.required, Validators.pattern(/^\(\d{3}\)-\d{3}-\d{4}$/)],
      ),

      firstName: new UntypedFormControl(this.employeeDetails?.firstName ?? '', [
        Validators.required,
        onlyWhitespaceValidator,
        Validators.maxLength(50),
        Validators.minLength(3),
        Validators.pattern('^[A-Za-z ]+$'),
      ]),

      lastName: new UntypedFormControl(this.employeeDetails?.lastName ?? '', [
        Validators.required,
        onlyWhitespaceValidator,
        Validators.maxLength(50),
        Validators.minLength(3),
        Validators.pattern('^[A-Za-z ]+$'),
      ]),

      displayName: new UntypedFormControl(
        this.employeeDetails?.displayName ?? '',
        [
          Validators.required,
          Validators.maxLength(50),
          Validators.minLength(3),
        ],
      ),

      dob: new UntypedFormControl(this.employeeDetails?.dob ?? '', [
        Validators.required,
      ]),

      gender: new UntypedFormControl(this.employeeDetails?.gender ?? '', [
        Validators.required,
      ]),
      address1: new UntypedFormControl(
        this.employeeDetails?.fullAddress?.streetName ?? '',
        [
          Validators.required,
          Validators.maxLength(100),
          Validators.minLength(3),
          onlyWhitespaceValidator,
        ],
      ),
      address2: new UntypedFormControl(
        this.employeeDetails?.fullAddress?.suite ?? '',
        [Validators.maxLength(100)],
      ),
      city: new UntypedFormControl(
        this.employeeDetails?.fullAddress?.city ?? '',
        [
          Validators.required,
          Validators.maxLength(50),
          Validators.minLength(3),
          onlyWhitespaceValidator,
        ],
      ),
      state: new UntypedFormControl(
        this.employeeDetails?.fullAddress?.stateCode ?? '',
        [Validators.required],
      ),
      postalCode: new UntypedFormControl(
        this.employeeDetails?.fullAddress?.postalCode ?? '',
        [Validators.required, Validators.pattern(/^\d{5}(-\d{4})?$/)],
      ),
      role: new UntypedFormControl(this.employeeDetails?.role ?? ''),
      dateOfJoin: new UntypedFormControl(this.employeeDetails?.doj ?? ''),
    });
  }

  public registerEmployee() {
    if (this.employee?.formStatus === this.formStatus?.UPDATE) {
      this.updateEmployee();
    } else {
      this.addEmployee();
    }
  }

  public get basicDeatilsValid() {
    const controlNames = [
      'title',
      'email',
      'contactNumber',
      'firstName',
      'lastName',
      'displayName',
      'dob',
      'gender',
      'address1',
      'address2',
      'city',
      'state',
      'postalCode',
    ];

    const isFormValid = () =>
      controlNames.every(
        (controlName) => this.employeeForm.get(controlName)?.valid,
      );
    return isFormValid();
  }

  public updateEmployee() {
    this.loader = true;
    const employee = this.employeeForm.value;
    const data = UpdateEmployee.bindData(employee);
    this.dataSubs.push(
      this.employeeService
        .UpdateEmployee(data, this.employeeDetails?.id)
        .subscribe({
          next: (response: any) => {
            if (response.success) {
              this.dialogRef.close(true);
              this.snackBar.open(
                this.translateService.instant('EMPLOYEE.EMPLOYEE_UPDATE'),
                this.translateService.instant('GLOBAL.ok'),
                { duration: 5000 },
              );
            } else {
              this.snackBar.open(
                this.translateService.instant('GLOBAL.ERROR'),
                this.translateService.instant('GLOBAL.ok'),
                { duration: 5000 },
              );
            }
            this.loader = false;
          },
          error: (err) => {
            console.log(err);
          },
        }),
    );
  }

  private getStates(): void {
    this.dataSubs.push(
      this.employeeService.getStates().subscribe((response) => {
        if (response.success && response?.data) {
          this.stateOptions = response?.data;
        }
      }),
    );
  }

  public getSummaryDetails(stepChange: boolean = false) {
    this.summaryData = this.employeeForm?.value;
    this.address = `${this.employeeForm.get('address1')?.value}, ${
      this.employeeForm.get('address2')?.value
        ? `${this.employeeForm.get('address2')?.value}, `
        : ''
    }${this.employeeForm.get('city')?.value}, ${this.employeeForm.get('state')?.value} ${this.employeeForm.get('postalCode')?.value}`;

    if (this.stepper && !stepChange) this.stepper.next();
  }

  public addEmployee() {
    this.loader = true;
    const employee = this.employeeForm.value;
    const password: string = this.genrateRandomPassword();
    const data = Employee.bindData(employee, password);
    this.dataSubs.push(
      this.employeeService.registerEmployee(data).subscribe({
        next: (response: RegisterEmployeeResponse) => {
          if (response.success) {
            this.dialogRef.close(true);
            this.snackBar.open(
              this.translateService.instant('EMPLOYEE.EMPLOYEE_CREATED'),
              this.translateService.instant('GLOBAL.ok'),
              { duration: 5000 },
            );
          } else {
            switch (response.message) {
              case AddEmployeeApiErrors.USER_MAILEXIST:
                this.errorMessage = this.translateService.instant(
                  'EMPLOYEE.ERROR.error_user_email_already_exists_for_tenant',
                );
                break;
              case AddEmployeeApiErrors.INSTRUCTOR_CANNOT_CREATE:
                this.errorMessage = this.translateService.instant(
                  'EMPLOYEE.ERROR.error_instructor_cannot_create_another_instructor',
                );
                break;
              case AddEmployeeApiErrors.OPEARTOR_CANNOT_CREATE:
                this.errorMessage = this.translateService.instant(
                  'EMPLOYEE.ERROR.error_operator_cannot_create_another_operator',
                );
                break;
              default:
                this.errorMessage =
                  this.translateService.instant('GLOBAL.ERROR');
            }
            if (this.errorMessage) {
              this.snackBar.open(
                this.errorMessage,
                this.translateService.instant('GLOBAL.ok'),
                { duration: 5000 },
              );
            }
          }
          this.loader = false;
        },
        error: (err) => {
          console.log(err);
        },
      }),
    );
  }

  public getErrorMessage(control: AbstractControl, fieldLabel: string): void {
    if (control.errors && control.errors.required) {
      return this.translateService.instant('FORM_VALIDATIONS.REQUIRED', {
        name: fieldLabel,
      });
    } else if (control.errors && control.errors.minlength) {
      return this.translateService.instant('VALIDATIONS.MIN_LENGTH_TITLE', {
        minLength: control.errors.minlength.requiredLength,
      });
    } else if (control.errors && control.errors.maxlength) {
      return this.translateService.instant('VALIDATIONS.MAX_LENGTH_TITLE', {
        maxLength: control.errors.maxlength.requiredLength,
        title: fieldLabel,
      });
    } else if (control.errors && control.errors.whitespace) {
      return this.translateService.instant(
        'FORM_VALIDATIONS.LEADING_WHITESPACE_NOT_ALLOWED',
      );
    } else if (control.errors && control.errors.pattern) {
      return this.translateService.instant('FORM_VALIDATIONS.PATTERN', {
        name: fieldLabel,
      });
    } else if (control?.errors && control?.errors?.whitespace) {
      return this.translateService.instant(
        'FORM_VALIDATIONS.LEADING_WHITE_SPACES',
      );
    }

    return;
  }

  public genrateRandomPassword() {
    const uppercaseLetters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
    const lowercaseLetters = 'abcdefghijklmnopqrstuvwxyz';
    const numbers = '0123456789';
    const specialCharacters = '!@#$%^&*()?';

    const allCharacters =
      uppercaseLetters + lowercaseLetters + numbers + specialCharacters;
    //Password must contain at least 1 uppercase letter, 1 lowercase letter, 1 number, 1 special character,
    let password =
      this.getRandomCharacter(uppercaseLetters) +
      this.getRandomCharacter(lowercaseLetters) +
      this.getRandomCharacter(numbers) +
      this.getRandomCharacter(specialCharacters);
    // genarated  the password   after four digits
    for (let i = password.length; i < 8; i++) {
      password += this.getRandomCharacter(allCharacters);
    }

    // returns shuffled password
    return password
      .split('')
      .sort(() => Math.random() - 0.5)
      .join('');
  }

  //to get random individual charcter
  public getRandomCharacter(characterSet: string) {
    const randomIndex = Math.floor(Math.random() * characterSet.length);
    return characterSet.charAt(randomIndex);
  }

  public get valid() {
    if (this.employeeForm.valid && this.employeeForm.dirty) {
      return true;
    } else {
      return false;
    }
  }

  ngOnDestroy(): void {
    this.clearDataSubs();
    if (this.updateEmployeeSub) {
      this.updateEmployeeSub.unsubscribe();
    }
  }

  preventNegative(event: any): void {
    if (event.target.value === '' || event.target.value < 0) {
      event.target.value = '';
    }
  }
}
