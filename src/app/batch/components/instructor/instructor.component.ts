import { Component, Inject, OnDestroy } from '@angular/core';
import {
  AbstractControl,
  UntypedFormControl,
  UntypedFormGroup,
  Validators,
} from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { TranslateService } from '@ngx-translate/core';
import {
  BatchService,
  InstructorPatchResponse,
} from '../../data-providers/batch.service';
import { MatSnackBar } from '@angular/material/snack-bar';
import { ChangeInstructor, Status } from '../../models/batch-constant';
import { SubscriptionBase } from 'src/app/global/utils/subscription-base';
import { EligibilityError } from '../../models/batch-constant';
import {
  BatchAvailableInstructors,
  ClassAvailableInstructor,
} from 'src/app/user/models/instructors';
import { ChangeClassInstructor } from '../../models/instructor-constant';
import { ChangeClassInstructors } from '../../models/batch-constants';
@Component({
  selector: 'app-instructor',
  templateUrl: './instructor.component.html',
  styleUrls: ['./instructor.component.scss'],
})
export class InstructorComponent extends SubscriptionBase implements OnDestroy {
  public showError?: boolean;

  public errorMessage?: string;

  public instructorForm!: UntypedFormGroup;

  public batchInstructors?: BatchAvailableInstructors[];

  public classInstructors?: ClassAvailableInstructor[];

  public status: Status = Status.PUBLISHED;

  public loader?: boolean;

  private instructorConstant = ChangeClassInstructors;

  // public instructorData = [
  //   { id: 'd915c3f7-7e6b-46dd-83db-bf67dffe75b1', name: 'John McCullum' },
  //   { id: 2, name: 'Marries Torries' },
  //   { id: 3, name: 'Albert Hichcock' },
  //   { id: 4, name: 'James Marren' },
  //   { id: 5, name: 'Donald Stuward' },
  // ];
  constructor(
    private readonly snackBar: MatSnackBar,
    private readonly translate: TranslateService,
    public batchService: BatchService,
    @Inject(MAT_DIALOG_DATA)
    public readonly instructorDetails: ChangeInstructor,
    private matDialogRef: MatDialogRef<InstructorComponent>,
  ) {
    super();
  }

  public ngOnInit(): void {
    this.prepareForm();
    this.getInstructors();
  }

  private prepareForm(): void {
    this.instructorForm = new UntypedFormGroup({
      instructorId: new UntypedFormControl(
        this.instructorDetails?.batchDetails
          ? this.instructorDetails?.batchDetails?.instructor?.id
          : this.instructorDetails?.classDetails?.instructor?.id ?? '',
        [Validators.required],
      ),
    });
  }

  public getInstructors() {
    if (this.instructorDetails?.batchDetails?.id) {
      this.loader = true;
      this.dataSubs.push(
        this.batchService
          .getBatchInstructors(this.instructorDetails?.batchDetails?.id)
          .subscribe({
            next: (response) => {
              if (response?.success) {
                if (response?.responseData) {
                  this.batchInstructors = response?.responseData;
                } else {
                  this.batchInstructors = [];
                }
              } else {
                if (
                  response?.message === EligibilityError?.BATCH_CLASS_NOT_FOUND
                ) {
                  this.snackBar.open(
                    this.translate.instant(
                      'BATCHES.ERROR.error_batch_class_not_found',
                    ),
                    this.translate.instant('GLOBAL.ok'),
                    { duration: 5000 },
                  );
                } else if (
                  response?.message === EligibilityError?.ENROLLEMENT_CONFLICT
                ) {
                  this.snackBar.open(
                    this.translate.instant(
                      'BATCHES.ERROR.error_batch_class_not_found',
                    ),
                    this.translate.instant('GLOBAL.ok'),
                    { duration: 5000 },
                  );
                } else {
                  this.snackBar.open(
                    this.translate.instant('GLOBAL.ERROR'),
                    this.translate.instant('GLOBAL.ok'),
                    { duration: 5000 },
                  );
                }
              }
              this.loader = false;
            },
            error: (e) => {
              console.log(e);
            },
          }),
      );
    }
    if (this.instructorDetails?.classDetails?.id) {
      this.loader = true;
      this.dataSubs.push(
        this.batchService
          .getClassInstructors(this.instructorDetails?.classDetails?.id)
          .subscribe({
            next: (response) => {
              if (response.success && response.responseData) {
                this.classInstructors = response.responseData;
              } else {
                if (
                  response?.message === EligibilityError?.BATCH_CLASS_NOT_FOUND
                ) {
                  this.snackBar.open(
                    this.translate.instant(
                      'BATCHES.ERROR.error_batch_class_not_found',
                    ),
                    this.translate.instant('GLOBAL.ok'),
                    { duration: 5000 },
                  );
                } else {
                  this.snackBar.open(
                    this.translate.instant('GLOBAL.ERROR'),
                    this.translate.instant('GLOBAL.ok'),
                    { duration: 5000 },
                  );
                }
              }
              this.loader = false;
            },
            error: (e) => {
              console.log(e);
            },
          }),
      );
    }
  }

  public updateInstructor() {
    const editData: number = this.instructorForm.get('instructorId')?.value;
    if (this.instructorDetails?.batchDetails?.id) {
      this.loader = true;
      this.dataSubs.push(
        this.batchService
          .updateBatchInstructor(
            editData,
            this.instructorDetails?.batchDetails?.id,
          )
          .subscribe({
            next: (response: InstructorPatchResponse) => {
              this.loader = false;
              if (response.success && response.responseData) {
                this.matDialogRef.close(true);
                this.snackBar.open(
                  this.translate.instant('BATCHES.INSTRUCTOR_UPDATED'),
                  this.translate.instant('GLOBAL.ok'),
                  { duration: 5000 },
                );
              } else {
                this.showError = true;
                this.errorMessage = response.message;
                if (
                  this.errorMessage === this.instructorConstant.BATCH_NOT_FOUND
                ) {
                  this.snackBar.open(
                    this.translate.instant('BATCHES.ERROR.BATCH_NOT_FOUND', {
                      locationName:
                        this.instructorDetails?.batchDetails?.location
                          ?.displayName,
                    }),
                    this.translate.instant('GLOBAL.ok'),
                    { duration: 5000 },
                  );
                  this.matDialogRef.close();
                } else {
                  this.snackBar.open(
                    this.translate.instant('GLOBAL.ERROR'),
                    this.translate.instant('GLOBAL.ok'),
                    { duration: 5000 },
                  );
                  this.matDialogRef.close();
                }
              }
              this.loader = false;
            },
            error: (error) => {
              this.loader = false;
              this.showError = true;
              this.errorMessage =
                error.message || this.translate.instant('GLOBAL.ERROR');
              this.snackBar.open(
                this.translate.instant('GLOBAL.ERROR'),
                this.translate.instant('GLOBAL.ok'),
                { duration: 5000 },
              );
            },
          }),
      );
    }
    if (this.instructorDetails?.classDetails?.id) {
      this.loader = true;
      const instructorData = ChangeClassInstructor.BindForm(editData, false);
      this.dataSubs.push(
        this.batchService
          .updateClassInstructor(
            instructorData,
            this.instructorDetails?.classDetails?.id,
          )
          .subscribe({
            next: (response: InstructorPatchResponse) => {
              this.loader = false;
              if (response.success && response.responseData) {
                this.matDialogRef.close(true);
                this.snackBar.open(
                  this.translate.instant('BATCHES.INSTRUCTOR_UPDATED'),
                  this.translate.instant('GLOBAL.ok'),
                  { duration: 5000 },
                );
              } else {
                this.showError = true;
                this.errorMessage = response.message;
                this.snackBar.open(
                  this.translate.instant('GLOBAL.ERROR'),
                  this.translate.instant('GLOBAL.ok'),
                  { duration: 5000 },
                );
              }
              this.loader = false;
            },
            error: (error) => {
              this.loader = false;
              this.showError = true;
              this.errorMessage =
                error.message || this.translate.instant('GLOBAL.ERROR');
              this.snackBar.open(
                this.translate.instant('GLOBAL.ERROR'),
                this.translate.instant('GLOBAL.ok'),
                { duration: 5000 },
              );
            },
          }),
      );
    }
  }

  public getErrorMessage(control: AbstractControl, fieldLabel: string) {
    if (control.errors && control.errors.required) {
      return this.translate.instant('FORM_VALIDATIONS.REQUIRED', {
        name: fieldLabel,
      });
    }
  }

  public get updateEnable() {
    if (
      (this.instructorForm.valid &&
        this.batchInstructors?.length &&
        this.instructorForm.dirty) ||
      (this.instructorForm.valid &&
        this.classInstructors?.length &&
        this.instructorForm.dirty)
    ) {
      return true;
    } else {
      return false;
    }
  }

  ngOnDestroy(): void {
    this.clearDataSubs();
  }
}
