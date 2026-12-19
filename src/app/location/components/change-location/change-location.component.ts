import { Component, Inject, OnDestroy, OnInit } from '@angular/core';
import {
  MAT_DIALOG_DATA,
  MatDialog,
  MatDialogRef,
} from '@angular/material/dialog';
import { LocationFormComponent } from '../location-form/location-form.component';
import {
  LocationListResponse,
  LocationService,
} from '../../data-providers/location.service';
import { Location } from '../../models/location';
import { SessionService } from 'src/app/global/services/session-service/session.service';
import { Router } from '@angular/router';
import { SubscriptionBase } from 'src/app/global/utils/subscription-base';
import {
  EmployeeDetailsResponse,
  EmployeeService,
} from 'src/app/employee/services/employee.service';
import { TranslateService } from '@ngx-translate/core';
import {
  AssignLocationBindForm,
  Employee,
} from 'src/app/employee/models/employee';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MatCheckboxChange } from '@angular/material/checkbox';
import { Status } from 'src/app/employee/models/employee-constant';

@Component({
  selector: 'app-change-location',
  templateUrl: './change-location.component.html',
  styleUrls: ['./change-location.component.scss'],
})
export class ChangeLocationComponent
  extends SubscriptionBase
  implements OnInit, OnDestroy
{
  public errorMsg!: boolean;

  public loader!: boolean;

  public locationList!: Location[];

  public selectedLocation: Location | null = null; // Initialize selectedLocation to null

  public employeeDetails?: Employee;

  public selectedLocations: number[] = [];

  public employeeStatus = Status;

  constructor(
    private readonly dialog: MatDialog,
    public dialogRef: MatDialogRef<ChangeLocationComponent>,
    private readonly locationService: LocationService,
    private sessionService: SessionService,
    private router: Router,
    @Inject(MAT_DIALOG_DATA) public data: string,
    private employeeService: EmployeeService,
    private translate: TranslateService,
    private snackBar: MatSnackBar,
  ) {
    super();
  }

  ngOnInit(): void {
    if (this.data) this.getEmployeeDetail(this.data);
    else this.getLocationList();
  }

  public changeLocation(): void {
    if (this.selectedLocation) {
      // Ensure selectedLocation is not null or undefined
      this.sessionService.setLocationDisaplayName(
        this.selectedLocation.displayName,
      );
      this.sessionService.setLocationId(String(this.selectedLocation.id));
      this.sessionService.setLocationUpdate(true);
      const currentUrl = this.router.url;

      let targetUrl = currentUrl;

      if (currentUrl.includes('terms')) {
        targetUrl = '/terms';
      } else if (currentUrl.includes('batches')) {
        targetUrl = '/batches';
      } else if (currentUrl.includes('classes')) {
        targetUrl = '/classes';
      }
      this.router.navigateByUrl('/', { skipLocationChange: true }).then(() => {
        this.router.navigate([targetUrl], { skipLocationChange: true });
      });
    }
    this.dialogRef.close();
  }

  public addLocation(): void {
    this.dialogRef.close();
    this.dialog.open(LocationFormComponent, {
      width: '600px',
      panelClass: ['custommodal'],
    });
  }

  public editLocation(location: Location): void {
    this.dialogRef.close();
    this.dialog.open(LocationFormComponent, {
      width: '600px',
      panelClass: ['custommodal'],
      data: location,
    });
  }

  public getEmployeeDetail(id: string) {
    this.loader = true;
    this.employeeService.getEmployeeDetails(id).subscribe({
      next: (res: EmployeeDetailsResponse) => {
        if (res?.success && res?.response) {
          this.employeeDetails = res?.response;
          this.getLocationList();
          this.selectedLocations =
            this.employeeDetails?.employeeLocations?.map(
              (location) => location.id,
            ) || [];
        } else {
          this.snackBar.open(
            this.translate.instant('GLOBAL.ERROR'),
            this.translate.instant('GLOBAL.ok'),
            { duration: 5000 },
          );
        }
      },
      error: (e) => {
        console.log(e);
        throw e;
      },
    });
  }

  public getLocationList(): void {
    this.loader = true;
    this.dataSubs.push(
      this.locationService
        .getLocationList()
        .subscribe((res: LocationListResponse) => {
          if (res?.success && res?.locations) {
            this.locationList = res.locations;
            const locationId = this.sessionService.getLocationId();
            this.selectedLocation = locationId
              ? this.locationList.find(
                  (location) => location.id === locationId,
                ) || null
              : null; // Ensure selectedLocation is assigned a valid value or null
          } else {
            this.errorMsg = true;
          }
          this.loader = false;
        }),
    );
  }

  public updateLastUsedLocation(locationId: number): void {
    this.loader = true;
    this.dataSubs.push(
      this.locationService.updateLastUsedLocation(locationId).subscribe({
        next: () => {
          this.loader = false;
          this.changeLocation();
        },
      }),
    );
  }

  public isLocationSelected(locationId: number): boolean {
    return (
      this.employeeDetails?.employeeLocations?.some(
        (value) => value.id === locationId,
      ) ?? false
    );
  }

  public onCheckboxChange(location: number, event: MatCheckboxChange) {
    if (event.checked) {
      this.selectedLocations.push(location);
    } else {
      const index = this.selectedLocations.indexOf(location);
      if (index > -1) {
        this.selectedLocations.splice(index, 1);
      }
    }
  }

  public updateAndChangeLocation(): void {
    let storedLocationId = this.sessionService.getLocationId();
    this.loader = true;
    if (this.selectedLocations.length) {
      let selectedLocation = AssignLocationBindForm.BindForm(
        this.selectedLocations,
      );
      this.dataSubs.push(
        this.employeeService
          .EmployeeAssignLocations(selectedLocation, this.data)
          .subscribe((value) => {
            if (value.success) {
              this.snackBar.open(
                this.translate.instant('EMPLOYEE.SUCCESSFULLY_ASIGNED'),
                this.translate.instant('GLOBAL.ok'),
                {
                  duration: 5000,
                },
              );
              this.dialogRef.close(true);
            } else {
              this.snackBar.open(
                this.translate.instant('EMPLOYEE.SUCCESSFULLY_FAILED'),
                this.translate.instant('GLOBAL.ok'),
                {
                  duration: 5000,
                },
              );
              this.dialogRef.close(false);
            }
            this.loader = false;
          }),
      );
    } else {
      if (this.selectedLocation?.id && storedLocationId) {
        if (this.selectedLocation.id !== storedLocationId) {
          this.updateLastUsedLocation(this.selectedLocation.id);
          return;
        } else {
          this.dialogRef.close();
        }
      } else {
        this.dialogRef.close();
      }
    }
  }

  ngOnDestroy(): void {
    this.clearDataSubs();
  }
}
