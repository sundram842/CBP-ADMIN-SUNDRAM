import { Component } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { AddEmployeePopupComponent } from '../add-employee-popup/add-employee-popup.component';
import {
  EmployeeResponse,
  EmployeeService,
  StatusResponse,
} from '../../services/employee.service';
import { MatTableDataSource } from '@angular/material/table';
import { Employee } from '../../models/employee';
import {
  EmployeeRole,
  FormStatus,
  Status,
} from '../../models/employee-constant';
import { Subscription } from 'rxjs';
import { MatSnackBar } from '@angular/material/snack-bar';
import { TranslateService } from '@ngx-translate/core';
import { CommonService } from 'src/app/shared/data-providers/common.service';
import { SubscriptionBase } from 'src/app/global/utils/subscription-base';
import {
  AbstractControl,
  FormControl,
  UntypedFormBuilder,
  UntypedFormControl,
  UntypedFormGroup,
} from '@angular/forms';
import { EmployeeRoleDropDown, StatusDropDown } from '../../employee-constant';
import { EmployeeActiveconfirmationComponent } from '../employee-activeconfirmation/employee-activeconfirmation.component';
import { InstructorBatchesComponent } from '../instructor-batches/instructor-batches.component';
import { Router } from '@angular/router';
import { ChangeLocationComponent } from 'src/app/location/components/change-location/change-location.component';
import { MatSelect } from '@angular/material/select';
import { AuthenticationService } from 'src/app/core/services/authentication.service';
import { User } from 'src/app/user/models/eligible-user';
@Component({
  selector: 'app-employee-list',
  templateUrl: './employee-list.component.html',
  styleUrls: ['./employee-list.component.scss'],
})
export class EmployeeListComponent extends SubscriptionBase {
  public showError: boolean = false;

  displayedColumns: string[] = [
    'id',
    'name',
    'email',
    'role',
    'gender',
    'status',
    'actions',
  ];

  public dataSource!: MatTableDataSource<Employee>;

  public role = EmployeeRole;

  public loader!: boolean;

  public employeeListSub!: Subscription;

  public employeeStatusSub!: Subscription;

  public status = Status;

  public roleEnum = EmployeeRole;

  public statusList = StatusDropDown;

  public roleList = EmployeeRoleDropDown;

  public filterGroup!: UntypedFormGroup;

  public basicFilter = new FormControl('');

  public employeeRole = EmployeeRole;

  public user?: User;

  constructor(
    public dialog: MatDialog,
    private employeeService: EmployeeService,
    private snackBar: MatSnackBar,
    private translateService: TranslateService,
    private readonly commonService: CommonService,
    private filterBuilder: UntypedFormBuilder,
    private readonly route: Router,
    private authenticationService: AuthenticationService,
  ) {
    super();
    this.setPageTitle();
  }

  ngOnInit() {
    this.getEmployeeList();
    this.getUserDetails();
    this.prepareFilterForm();
    this.basicFilter.valueChanges.subscribe(() => {
      this.applyFilter();
    });
  }

  getUserDetails() {
    this.authenticationService
      .getUserDetails()
      .then((res) => {
        if (res.success && res.user) {
          this.user = res.user;
        }
      })
      .catch(() => {});
  }

  private prepareFilterForm() {
    this.filterGroup = this.filterBuilder.group({
      statusControl: new UntypedFormControl(''),
      roleControl: new UntypedFormControl(''),
    });
  }

  public get filterControl() {
    return this.filterGroup.controls;
  }

  public setPageTitle(): void {
    let title = 'Employees';
    this.commonService.updateHeader({ title: title });
  }

  public updateEmployee(id: string) {
    this.dialog
      .open(AddEmployeePopupComponent, {
        width: '600px',
        panelClass: ['custommodal', 'addNewEmployeePopup'],
        disableClose: true,
        data: {
          employeeId: id,
          formStatus: FormStatus.UPDATE,
        },
      })
      .afterClosed()
      .subscribe((data: boolean) => {
        if (data) {
          this.getEmployeeList();
          this.clearFilter();
        }
      });
  }

  public invalidLocation(element: Employee): boolean {
    return (
      element.role === this.employeeRole.TENANT_OPERATOR && !element.location
    );
  }

  public getEmployeeList(
    filterKeyWordBystatus: string[] = [],
    filterKeyWordByRole: string[] = [],
  ) {
    this.loader = true;
    this.employeeListSub = this.employeeService
      .getEmployee(filterKeyWordBystatus, filterKeyWordByRole)
      .subscribe({
        next: (res: EmployeeResponse) => {
          if (res?.success && res?.response) {
            this.dataSource = new MatTableDataSource<Employee>(res?.response);
            if (this.basicFilter?.value) {
              this.applyFilter();
            }
          } else {
            this.loader = false;
            this.dataSource.data = [];
          }
          this.loader = false;
        },
        error: (e) => {
          console.log(e);
          throw e;
        },
      });
  }

  public applyFilter() {
    const filterValue = this.basicFilter?.value?.trim().toLowerCase();
    if (this.dataSource) {
      this.dataSource.filterPredicate = (data: Employee, filter: string) => {
        const searchFields = [
          data?.displayName,
          data?.email,
          data?.employmentId,
        ];
        return searchFields.some(
          (column) => column && column.toLowerCase().includes(filter),
        );
      };

      this.dataSource.filter = filterValue ?? '';
    }
  }

  public clearFilter() {
    if (
      this.filterControl.statusControl.value ||
      this.filterControl.roleControl.value ||
      this.basicFilter.value
    ) {
      this.basicFilter.reset();
      this.filterGroup.reset();
      this.getEmployeeList();
    }
  }

  public addEmployee(): void {
    this.dialog
      .open(AddEmployeePopupComponent, {
        width: '800px',
        panelClass: ['fullscreenpopup', 'addNewEmployeePopup'],
        disableClose: true,
        data: {
          employeeId: '',
          formStatus: FormStatus.CREATE,
        },
      })
      .afterClosed()
      .subscribe((data) => {
        if (data) {
          this.getEmployeeList();
        }
      });
  }

  public employeeDetails(id: string): void {
    this.route.navigateByUrl('/employees/' + id);
  }

  public changeStatus(
    status: string,
    id: string,
    role: EmployeeRole,
    employeeDisplayName: string,
    employeeId: string,
  ) {
    const employeeStatus =
      status === Status.ACTIVE || status === Status.REGISTER
        ? Status.DISABLE
        : Status.ENABLE;

    this.dialog
      .open(EmployeeActiveconfirmationComponent, {
        width: '450px',
        // height: '200px',
        panelClass: ['customConformationPopup'],
        disableClose: true,
        data: {
          employeeId,
          employeeDisplayName,
          status: status,
        },
      })
      .afterClosed()
      .subscribe((data) => {
        if (data) {
          this.changeEmployeeStatus(
            status,
            id,
            role,
            employeeDisplayName,
            employeeStatus,
            employeeId,
          );
        }
      });
  }

  changeEmployeeStatus(
    status: string,
    id: string,
    role: EmployeeRole,
    employeeDisplayName: string,
    employeeStatus: string,
    employeeId: string,
  ) {
    if (role === EmployeeRole.TENANT_INSTRUCTOR && status === Status.ACTIVE) {
      const dialogRef = this.dialog.open(InstructorBatchesComponent, {
        width: '800px',
        disableClose: true,
        panelClass: ['custommodal', 'conflictBatchPopup'],
        data: {
          id: id,
          employeeStatus: employeeStatus,
          employeeDisplayName: employeeDisplayName,
          employeeId: employeeId,
        },
      });
      dialogRef.afterClosed().subscribe((result) => {
        if (result) {
          this.getEmployeeList();
        }
      });
    } else {
      this.loader = true;

      this.employeeStatusSub = this.employeeService
        .changeStatus(id, employeeStatus)
        .subscribe({
          next: (res: StatusResponse) => {
            if (res?.success) {
              this.getEmployeeList();
              this.snackBar.open(
                this.translateService.instant('EMPLOYEE.STATUS_UPDATE', {
                  status:
                    status === Status.ACTIVE || status === Status.REGISTER
                      ? Status.INACTIVE
                      : Status.ACTIVE,
                }),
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
          error: (e) => {
            console.log(e);
            throw e;
          },
        });
    }
  }

  public assignLocation(id: string) {
    const dialog = this.dialog.open(ChangeLocationComponent, {
      width: '600px',
      panelClass: ['custommodal', 'changelocationPopup'],
      disableClose: true,
      data: id,
    });

    this.dataSubs.push(
      dialog.afterClosed().subscribe((response) => {
        if (response) {
          this.getEmployeeList();
        }
      }),
    );
  }

  public onSubmit(
    statusControl: AbstractControl,
    roleControl: AbstractControl,
    event: MatSelect,
  ): void {
    let filterByStatus = [];
    let filterByRole = [];
    if (
      statusControl &&
      statusControl.value &&
      statusControl.value.length > 0
    ) {
      filterByStatus = statusControl.value.map((status: any) => status.key);
    }
    if (roleControl && roleControl.value && roleControl.value.length > 0) {
      filterByRole = roleControl.value.map((role: any) => role.key);
    }
    if (
      filterByStatus?.length > 0 ||
      filterByRole?.length > 0 ||
      this.basicFilter?.value
    ) {
      this.getEmployeeList(filterByStatus, filterByRole);
    }
    event.close();
  }

  ngOnDestroy(): void {
    if (this.employeeListSub) {
      this.employeeListSub.unsubscribe();
    }
    if (this.employeeStatusSub) {
      this.employeeStatusSub.unsubscribe();
    }
    this.clearDataSubs();
  }
}
