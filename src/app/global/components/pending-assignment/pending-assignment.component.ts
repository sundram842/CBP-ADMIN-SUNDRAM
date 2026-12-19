import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SharedModule } from 'src/app/shared/shared.module';
import { AuthenticationService } from 'src/app/core/services/authentication.service';
import { EmployeeRole } from 'src/app/employee/models/employee-constant';
import { Router, RouterModule } from '@angular/router';
import { User } from 'src/app/user/models/eligible-user';

@Component({
  selector: 'app-pending-assignment',
  standalone: true,
  imports: [CommonModule, SharedModule, RouterModule],
  templateUrl: './pending-assignment.component.html',
  styleUrls: ['./pending-assignment.component.scss'],
})
export class PendingAssignmentComponent {
  private employeeRole = EmployeeRole;

  public user!: User;

  constructor(
    private readonly authenticationService: AuthenticationService,
    private router: Router,
  ) {}

  ngOnInit() {
    this.getUserDetails();
  }

  getUserDetails() {
    this.authenticationService
      .getUserDetails()
      .then((res) => {
        if (res.success && res.user) {
          this.user = res.user;
          if (
            res?.user?.role === this.employeeRole.TENANT_OPERATOR &&
            res.user.location
          ) {
            localStorage.setItem('role', res?.user?.role);
            localStorage.setItem('user-location', String(res?.user?.location));
            this.router.navigateByUrl('/terms');
          }
        }
      })
      .catch(() => {});
  }

  public refreshStatus() {
    window.location.reload();
  }
}
