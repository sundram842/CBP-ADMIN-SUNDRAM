import { Component, Inject, OnDestroy } from '@angular/core';
import {
  AbstractControl,
  UntypedFormControl,
  UntypedFormGroup,
  Validators,
} from '@angular/forms';
import { TranslateService } from '@ngx-translate/core';
import {
  CreateLocationResponse,
  LocationService,
} from '../../data-providers/location.service';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { SubscriptionBase } from 'src/app/global/utils/subscription-base';

@Component({
  selector: 'app-location-form',
  templateUrl: './location-form.component.html',
  styleUrls: ['./location-form.component.scss'],
})
export class LocationFormComponent
  extends SubscriptionBase
  implements OnDestroy
{
  public headerTitle!: string;

  public actionLabel!: string;

  public stateData = [
    { id: 1, name: 'Alabama' },
    { id: 2, name: 'Alaska' },
    { id: 3, name: 'Arizona' },
    { id: 4, name: 'Arkansas' },
  ];

  public pageState!: string;

  public locationForm: UntypedFormGroup = new UntypedFormGroup({});

  constructor(
    private readonly translate: TranslateService,
    private readonly locationService: LocationService,
    public dialogRef: MatDialogRef<LocationFormComponent>,
    @Inject(MAT_DIALOG_DATA) public readonly data: any,
  ) {
    super();
  }

  public ngOnInit(): void {
    if (this.data) {
      console.log(this.data);
      this.pageState = 'edit';
      this.headerTitle = 'Edit Location';
      this.actionLabel = 'Edit Location';
    } else {
      this.pageState = 'add';
      this.headerTitle = 'New Location';
      this.actionLabel = 'Add Location';
    }
    this.prepareForm();
  }

  private prepareForm(): void {
    this.locationForm = new UntypedFormGroup({
      street: new UntypedFormControl('', [Validators.required]),
      suite: new UntypedFormControl(''),
      city: new UntypedFormControl(
        this.data && this.data.name ? this.data.name : '',
        [Validators.required],
      ),
      state: new UntypedFormControl('', [Validators.required]),
      postalCode: new UntypedFormControl('', [
        Validators.required,
        Validators.pattern(/^[1-9]+(\.[1-9]{1,2})?$/),
      ]),
    });
  }

  public getErrorMessage(control: AbstractControl, fieldLabel: string): void {
    if (control.errors && control.errors.required) {
      return this.translate.instant('FORM_VALIDATIONS.REQUIRED', {
        name: fieldLabel,
      });
    } else if (control.errors && control.errors.minlength) {
      return this.translate.instant('VALIDATIONS.MIN_LENGTH_TITLE', {
        minLength: control.errors.minlength.requiredLength,
      });
    } else if (control.errors && control.errors.min) {
      return this.translate.instant('VALIDATIONS.MIN_VALUE_CURRENCY', {
        minimumValue: control.errors.min.min,
      });
    } else if (control.errors && control.errors.pattern) {
      return this.translate.instant('FORM_VALIDATIONS.PATTERN', {
        name: fieldLabel,
      });
    }
    return;
  }

  public postLocation(): void {
    if (this.pageState === 'add') {
      this.createLocation();
    } else {
      this.editLocation(this.data.id);
    }
  }

  private createLocation(): void {
    let postBody = this.locationForm.value;
    this.dataSubs.push(
      this.locationService.createLocation(postBody).subscribe({
        next: (response: CreateLocationResponse) => {
          if (response.success) {
            this.dialogRef.close();
            console.log('new location created successfully');
          } else {
            console.log('error while creating new location');
          }
        },
      }),
    );
  }

  private editLocation(locationId: number): void {
    let postBody = this.locationForm.value;
    this.dataSubs.push(
      this.locationService.editLocation(postBody, locationId).subscribe({
        next: (response: CreateLocationResponse) => {
          if (response.success) {
            this.dialogRef.close();
            console.log(' location updated successfully');
          } else {
            console.log('error while updating the location');
          }
        },
      }),
    );
  }

  ngOnDestroy(): void {
    this.clearDataSubs();
  }
}
