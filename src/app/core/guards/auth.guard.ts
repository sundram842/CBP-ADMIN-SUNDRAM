import { Injectable } from '@angular/core';
import { Router } from '@angular/router';
import { EmployeeRole } from 'src/app/employee/models/employee-constant';

@Injectable({
  providedIn: 'root',
})
export class AuthGuard {
  private employeeRole = EmployeeRole;

  constructor(private router: Router) {}

  canActivate(): boolean {
    if (localStorage.getItem('ctk')) {
      this.router.navigate(['/set-password'], {
        queryParams: { t: localStorage.getItem('ctk') },
        queryParamsHandling: 'merge',
      });
      return false;
    } else {
      if (localStorage.getItem('atk')) {
        const role = localStorage.getItem('role');
        const userLocation = localStorage.getItem('user-location');
        if (role === this.employeeRole.TENANT_OPERATOR && !userLocation) {
          this.router.navigate(['/pending-assignment']);
          return false;
        }
        return true;
      } else {
        this.router.navigate(['login']);
        return false;
      }
    }
  }
}
