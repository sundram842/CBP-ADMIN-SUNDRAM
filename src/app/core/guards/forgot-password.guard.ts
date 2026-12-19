import { ActivatedRouteSnapshot, UrlTree, Router } from '@angular/router';
import { Observable } from 'rxjs';
import { Injectable } from '@angular/core';
import { RouterName } from 'src/app/global/services/forgot-constant';
import { SessionService } from 'src/app/global/services/session-service/session.service';

@Injectable({
  providedIn: 'root',
})
export class ChangePasswordGuard {
  constructor(
    private router: Router,
    private sessionService: SessionService,
  ) {}

  canActivate(
    next: ActivatedRouteSnapshot,
  ):
    | Observable<boolean | UrlTree>
    | Promise<boolean | UrlTree>
    | boolean
    | UrlTree {
    //TODO: Need to check login status
    const token = this.sessionService.getChangePasswordToken();
    const step = next.params.step;
    if (step === RouterName.OTP) {
      if (token) {
        return true;
      } else {
        this.router.navigate(['forgot-password']);
        return false;
      }
    } else {
      return true;
    }
  }
}
