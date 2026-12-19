import { Component } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { EmployeeService } from '../../services/employee.service';
import { Employee } from '../../models/employee';
import { EmployeeRole, Status } from '../../models/employee-constant';
import { MatSnackBar } from '@angular/material/snack-bar';
import { TranslateService } from '@ngx-translate/core';
import { ActivatedRoute, Router } from '@angular/router';
import { SubscriptionBase } from 'src/app/global/utils/subscription-base';
import { CommonService } from 'src/app/shared/data-providers/common.service';

@Component({
  selector: 'app-employee-details-tabsmodal',
  templateUrl: './employee-details-tabsmodal.component.html',
  styleUrls: ['./employee-details-tabsmodal.component.scss'],
})
export class EmployeeDetailsTabsmodalComponent extends SubscriptionBase {
  public isContent?: boolean;

  public employeeDetails!: Employee;

  public loader!: boolean;

  public status = Status;

  public isEmployeeUpdate: boolean = false;

  public empId!: string;

  public employeeStatus = Status;

  public selectedTabIndex: number = 0;

  public employeeRole = EmployeeRole;

  constructor(
    private employeeService: EmployeeService,
    public dialog: MatDialog,
    private readonly snackbar: MatSnackBar,
    private translate: TranslateService,
    private readonly router: Router,
    private activatedRoute: ActivatedRoute,
    private readonly commonService: CommonService,
  ) {
    super();
  }

  ngOnInit() {
    this.dataSubs.push(
      this.activatedRoute.params.subscribe((params) => {
        this.empId = params.memberId;
      }),
    );
    this.setPageTitle();
  }

  public setPageTitle(): void {
    let title = 'Employees';
    this.commonService.updateHeader({ title: title });
  }

  public getDob() {
    if (this.employeeDetails?.dob) {
      const dobYear = new Date(this.employeeDetails?.dob).getFullYear();
      const currentYear = new Date().getFullYear();
      const age = currentYear - dobYear;
      return age;
    } else {
      return '';
    }
  }

  public redirectTermList(): void {
    this.router.navigateByUrl('employees');
  }

  public receiveContent(evemt: boolean) {
    this.isContent = evemt;
  }

  ngOnDestroy(): void {
    this.clearDataSubs();
  }
}
