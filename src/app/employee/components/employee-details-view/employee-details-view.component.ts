import { Component, EventEmitter, Input, Output } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { SubscriptionBase } from 'src/app/global/utils/subscription-base';
import {
  EmployeeDetailsResponse,
  EmployeeService,
} from '../../services/employee.service';
import { MatSnackBar } from '@angular/material/snack-bar';
import { Employee } from '../../models/employee';
import {
  EmployeeRole,
  FormStatus,
  Status,
} from '../../models/employee-constant';
import { MatDialog } from '@angular/material/dialog';
import { AddEmployeePopupComponent } from '../add-employee-popup/add-employee-popup.component';
import { ChangeLocationComponent } from 'src/app/location/components/change-location/change-location.component';

@Component({
  selector: 'app-employee-details-view',
  templateUrl: './employee-details-view.component.html',
  styleUrls: ['./employee-details-view.component.scss'],
})
export class EmployeeDetailsPopupComponent extends SubscriptionBase {
  @Input({ required: true }) public empId?: string;

  @Output() public employeeById = new EventEmitter<Employee>();

  public loader?: boolean;

  public employeeDetails?: Employee;

  public employeeRole = EmployeeRole;

  public employeeStatusEnum = Status;

  constructor(
    private readonly translate: TranslateService,
    private readonly employeeService: EmployeeService,
    private readonly snackbar: MatSnackBar,
    private readonly dialog: MatDialog,
  ) {
    super();
  }

  ngOnInit(): void {
    if (this.empId) this.getEmployeeDetails(this.empId);
  }

  public getEmployeeDetails(id: string) {
    this.loader = true;
    this.dataSubs.push(
      this.employeeService.getEmployeeDetails(id).subscribe({
        next: (res: EmployeeDetailsResponse) => {
          if (res?.success && res?.response) {
            this.employeeDetails = res.response;
            if (this.employeeDetails) {
              this.employeeById.emit(this.employeeDetails);
            }
          } else {
            this.snackbar.open(
              this.translate.instant('GLOBAL.ERROR'),
              this.translate.instant('GLOBAL.ok'),
              { duration: 5000 },
            );
          }
          this.loader = false;
        },
        error: (e) => {
          console.log(e);
          throw e;
        },
      }),
    );
  }

  public editBasicDetails() {
    const dialog = this.dialog.open(AddEmployeePopupComponent, {
      width: '650px',
      panelClass: ['custommodal', 'addNewEmployeePopup'],
      disableClose: true,
      data: {
        employeeId: this.empId,
        formStatus: FormStatus.UPDATE,
      },
    });

    this.dataSubs.push(
      dialog.afterClosed().subscribe((value) => {
        if (value && this.empId) {
          this.getEmployeeDetails(this.empId);
        }
      }),
    );
  }

  public assignLocation() {
    const dialog = this.dialog.open(ChangeLocationComponent, {
      width: '600px',
      panelClass: ['custommodal', 'changelocationPopup'],
      disableClose: true,
      data: this.employeeDetails?.id,
    });
    this.dataSubs.push(
      dialog.afterClosed().subscribe((value) => {
        if (value && this.empId) {
          this.getEmployeeDetails(this.empId);
        }
      }),
    );
  }

  ngOnDestroy(): void {
    this.clearDataSubs();
  }
}
