import { CommonModule } from '@angular/common';
import { Component, OnDestroy, OnInit } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { Router } from '@angular/router';
import { Subscription } from 'rxjs';
import { AuthenticationService } from 'src/app/core/services/authentication.service';
import { NotificationListComponent } from 'src/app/global/components/notification-list/notification-list.component';
import { DialogService } from 'src/app/global/services/dialog-service/dialog.service';
import { NotificationService } from 'src/app/global/services/notification/notification.service';
import { SessionService } from 'src/app/global/services/session-service/session.service';
import { SubscriptionBase } from 'src/app/global/utils/subscription-base';
import {
  LocationListResponse,
  LocationService,
} from 'src/app/location/data-providers/location.service';
import { Location } from 'src/app/location/models/location';
import { CommonService } from 'src/app/shared/data-providers/common.service';
import { SharedModule } from 'src/app/shared/shared.module';
import { PasswordDialogComponent } from 'src/app/user/components/password-dialog/password-dialog.component';
import { User } from 'src/app/user/models/eligible-user';
import { EmployeeRole } from '../models/roles.constant';

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [CommonModule, SharedModule, NotificationListComponent],
  templateUrl: './header.component.html',
  styleUrls: ['./header.component.scss'],
})
export class AppHeaderComponent
  extends SubscriptionBase
  implements OnInit, OnDestroy
{
  changePasswordDialogSubscription?: Subscription;

  viewProfileSubscription?: Subscription;

  returnUrl?: string;

  headerContent: any = { title: '' };

  user!: User;

  currentRoute: any;

  public isOpen: boolean = false;

  public isprofileOpen: boolean = false;

  public notificationsCount?: number;

  public selectedLocation: Location | null = null; // Initialize selectedLocation to null

  public locationList!: Location[];

  private notificationCountSub!: Subscription;

  constructor(
    private _commonService: CommonService,
    private authenticationService: AuthenticationService,
    private dialogService: DialogService,
    private _router: Router,
    private dialog: MatDialog,
    private sessionService: SessionService,
    private router: Router, // public dialogRef: MatDialogRef<AppHeaderComponent>,
    private notificationService: NotificationService,
    private readonly locationService: LocationService,
  ) {
    super();
    this.dataSubs.push(
      this._commonService.getHeader().subscribe((data) => {
        this.headerContent = data;
      }),
    );
    this.getUserDetails();
  }

  getUserDetails() {
    //TODO: need to implement
    this.authenticationService
      .getUserDetails()
      .then((res) => {
        if (res.success && res.user) {
          this.user = res.user;
          if (this.user.role === EmployeeRole.TENANT_OPERATOR) {
            const defaultLocation = this.sessionService.getLocationId();
            if (!defaultLocation) {
              this.getLocation(this.user.location);
              this.sessionService.setRole(String(this.user.role));
            }
          } else {
            const defaultLocation = this.sessionService.getLocationId();
            if (!defaultLocation) {
              this.setDefultLoaction();
            }
          }
        }
      })
      .catch(() => {});
  }

  getLocation(locationId?: number) {
    this.locationService
      .getLocationList()
      .subscribe((res: LocationListResponse) => {
        if (res.success && res.locations) {
          this.locationList = res.locations;
          this.selectedLocation = locationId
            ? this.locationList.find(
                (location) => location.id === locationId,
              ) || null
            : null; // Ensure selectedLocation is assigned a valid value or null

          if (this.selectedLocation) {
            this.sessionService.setLocationId(String(this.selectedLocation.id));
            this.sessionService.setLocationDisaplayName(
              this.selectedLocation.displayName,
            );
            this.sessionService.setLocationUpdate(true);
            const currentUrl = this.router.url;
            this.router
              .navigateByUrl('/', { skipLocationChange: true })
              .then(() => {
                this.router.navigate([currentUrl], {
                  skipLocationChange: true,
                });
              });
          }
        } else {
        }
      });
  }

  private setDefultLoaction() {
    if (this.user?.lastUsedLocation) {
      this.sessionService.setLocationDisaplayName(
        String(this.user?.lastUsedLocation.displayName),
      );
      this.sessionService.setLocationId(String(this.user?.lastUsedLocation.id));
      this.sessionService.setLocationUpdate(true);
      const currentUrl = this.router.url;
      this.router.navigateByUrl('/', { skipLocationChange: true }).then(() => {
        this.router.navigate([currentUrl], { skipLocationChange: true });
      });
    }
  }

  viewProfile() {
    this.returnUrl = this._router.url;
    this._router.navigate([this.returnUrl]);
    // const dialogRef = this.dialogService.openDialog(
    //   // ViewProfileComponent,
    //   'customdailog',
    //   '600px',
    //   true
    // );
    // this.viewProfileSubscription = dialogRef
    //   .afterClosed()
    //   .subscribe((result) => {
    //     if (result) {
    //     } else {
    //       return;
    //     }
    //   });
  }

  changePassword() {
    // this.returnUrl = this._router.url;
    // this._router.navigate([this.returnUrl]);
    const dialogRef = this.dialog.open(PasswordDialogComponent, {
      width: '500px',
      panelClass: ['custommodal', 'changePasswordPopup'],
      disableClose: true,
    });
    this.dataSubs.push(
      dialogRef.afterClosed().subscribe((result) => {
        if (result) {
        } else {
          return;
        }
      }),
    );
  }

  updateProfileLetters() {
    // this.helperService.getUpdateProfileLetters().subscribe((response) => {
    //   this.getUserDetails();
    // });
  }

  logout(): void {
    this.sessionService.postLogout();
    this.router.navigate(['/login']);
  }

  ngOnInit(): void {
    if (this.sessionService.accessToken) {
      this.subscribeNotificationCount();
      this.notificationService.subscribeNotificationCount();
    }
  }

  public toggleOffcanvas() {
    this.notificationService.getNotificationCount().subscribe((data) => {
      if (data.success) this.notificationsCount = data.count;
    });
    this.isOpen = !this.isOpen;
    const body = document.body;

    if (this.isOpen) {
      body.classList.add('notifications-open');
    } else {
      body.classList.remove('notifications-open');
    }
  }

  public toggleSidebar() {
    this.isprofileOpen = !this.isprofileOpen;
    const body = document.body;
    if (this.isprofileOpen) {
      body.classList.add('profile-open');
    } else {
      body.classList.remove('profile-open');
    }
  }

  navigateToNotifications(): void {
    this.router.navigateByUrl('/notifications');
    this.toggleOffcanvas();
  }

  subscribeNotificationCount(): void {
    this.notificationCountSub = this.notificationService
      .subscribeNotificationCountPeriodically()
      .subscribe();

    this.notificationService.notificationCount().subscribe((count) => {
      this.notificationsCount = count;
    });
  }

  ngOnDestroy(): void {
    if (this.notificationCountSub) {
      this.notificationCountSub.unsubscribe();
    }
    this.clearDataSubs();
  }
}
