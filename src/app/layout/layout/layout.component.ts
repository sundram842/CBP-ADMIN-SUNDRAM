import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { AppSidebarComponent } from '../sidebar/sidebar.component';
import { Router, RouterModule } from '@angular/router';

import { DialogService } from '../../global/services/dialog-service/dialog.service';
import { AppHeaderComponent } from '../header/header.component';
import { AuthenticationService } from 'src/app/core/services/authentication.service';
import { EmployeeRole } from 'src/app/employee/models/employee-constant';

@Component({
  selector: 'app-layout',
  standalone: true,
  imports: [
    CommonModule,
    AppHeaderComponent,
    AppSidebarComponent,
    RouterModule,
  ],
  providers: [DialogService],
  templateUrl: './layout.component.html',
  styleUrls: ['./layout.component.scss'],
})
export class AppLayoutComponent {
  public role?: string;

  public isShowSidebar: boolean = true;

  private employeeRole = EmployeeRole;

  public loader?: boolean;

  constructor(
    private readonly authenticationService: AuthenticationService,
    private router: Router,
  ) {}

  ngOnInit() {
    this.getUserDetails();
  }

  private getUserDetails() {
    this.loader = true;
    this.authenticationService
      .getUserDetails()
      .then((res) => {
        this.role = res?.user?.role;
        if (
          res?.user?.role === this.employeeRole.TENANT_OPERATOR &&
          !res?.user?.location
        ) {
          this.isShowSidebar = false;
        }
        this.loader = false;
      })
      .catch(() => {});
  }
}
