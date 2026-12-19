import { Component, OnInit } from '@angular/core';
import {
  AbstractControl,
  UntypedFormBuilder,
  UntypedFormGroup,
  Validators,
} from '@angular/forms';
import { MatDialogRef } from '@angular/material/dialog';
import { MatSnackBar } from '@angular/material/snack-bar';
import { TranslateService } from '@ngx-translate/core';
import { AuthenticationService } from '../core/services/authentication.service';
import { Profile } from '../models/profile.model';
import { CommonService } from '../shared/data-providers/common.service';
import { SharedModule } from '../shared/shared.module';
import { CommonModule } from '@angular/common';
// import { FileUploader } from 'ng2-file-upload';
// import { environment } from 'src/environments/environment';
@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [CommonModule, SharedModule],
  templateUrl: './profile.component.html',
  styleUrls: ['./profile.component.scss'],
})
export class ProfileComponent implements OnInit {
  adminDetails?: Profile;

  adminUpdateForm: UntypedFormGroup = new UntypedFormGroup({});

  formLoader: boolean = false;

  constructor(
    private _commonService: CommonService,
    private authenticationService: AuthenticationService,
    private fb: UntypedFormBuilder,
    public dialogRef: MatDialogRef<ProfileComponent>,
    private snackBar: MatSnackBar,
    private translate: TranslateService,
  ) {}

  ngOnInit(): void {
    this.getProfileDetails();
    this.intializeProfileUpdateForm();
  }

  intializeProfileUpdateForm() {
    this.adminUpdateForm = this.fb.group({
      firstName: [this.adminDetails?.firstName, Validators.required],
      lastName: [this.adminDetails?.lastName, Validators.required],
      email: [this.adminDetails?.email, Validators.required],
    });
  }

  getProfileDetails() {
    this.formLoader = true;

    this.authenticationService
      .getProfile()
      .then((response) => {
        if (response.success && response.responseData) {
          this.adminDetails = response.responseData;
          this.intializeProfileUpdateForm();
        }
        this.formLoader = false;
      })
      .catch(() => {
        this.formLoader = false;
      });
  }

  updateProfile(adminUpdateForm: UntypedFormGroup) {
    if (adminUpdateForm.valid) {
      this.formLoader = true;
      let adminData = adminUpdateForm.value;
      let data = {
        userId: this.adminDetails?.id,
        role: this.adminDetails?.role,
      };
      new Profile().convertUpdateInput(adminData, data);
      // this.employeeService
      //   .employeeDetailsUpdate(postData)
      //   .then((response) => {
      //     this.formLoader = false;
      //     if (response.success) {
      //       this.showSnackbarMessage('ACTIONS.PROFILE_UPDATED_SUCCESSFULLY');
      //       this.dialogRef.close(true);
      //     }
      //   })
      //   .catch((error) => {
      //     this.formLoader = false;
      //     let errorStatus = error?.status;
      //     let errorMessage = error?.error?.message;
      //     if (HttpStatusCode.InternalServerError == errorStatus) {
      //       this.showSnackbarMessage('LOGIN.INTERNAL_SERVER_ERROR');
      //     }
      //   });
    } else {
      this.showSnackbarMessage('ERRORS.INVALID_FORM_SUBMIT');
      this.formLoader = false;
    }
  }

  close() {
    this.dialogRef.close();
  }

  getFirstNameErrorMessage(control: AbstractControl) {
    if (control.errors && control.errors.minlength) {
      return this.translate.instant('VALIDATIONS.FIRST_NAME_MIN_LENGTH', {
        length: control.errors.minlength.requiredLength,
      });
    }
  }

  showSnackbarMessage(msg: string, duration: number = 5000) {
    if (msg)
      this.snackBar.open(
        this.translate.instant(msg),
        this.translate.instant('GLOBAL.CLOSE'),
        {
          duration: duration,
        },
      );
  }
}
