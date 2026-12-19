import { Component, OnDestroy } from '@angular/core';
import { User } from '../../models/eligible-user';
import {
  GetUserProfileData,
  StudentSelectionService,
} from '../../data-providers/student-selection.service';
import { MatDialog } from '@angular/material/dialog';
import { InvitePopupComponent } from '../invite-popup/invite-popup.component';
import { PasswordFormContext } from '../../models/change-password-constants';
import { PasswordDialogComponent } from '../password-dialog/password-dialog.component';
import {
  MemberBasicInfo,
  MemberContext,
} from 'src/app/global/models/global-constants';
import { Router } from '@angular/router';
import { SubscriptionBase } from '../../../global/utils/subscription-base';
import {
  LocationListResponse,
  LocationService,
} from 'src/app/location/data-providers/location.service';
import { Location } from 'src/app/location/models/location';
import { SessionService } from 'src/app/global/services/session-service/session.service';
import { EmployeeRole } from 'src/app/layout/models/roles.constant';

@Component({
  selector: 'app-user-profile',
  templateUrl: './user-profile.component.html',
  styleUrls: ['./user-profile.component.scss'],
})
export class UserProfileComponent
  extends SubscriptionBase
  implements OnDestroy
{
  pageContext = PasswordFormContext;

  public user?: User;

  public showError?: boolean;

  public errorMessage?: string;

  public userLoading?: boolean;

  public locationList!: Location[];

  public selectedLocation: Location | null = null; // Initialize selectedLocation to null

  public detailContext: MemberBasicInfo = MemberBasicInfo.PROFILE;

  public memberContext: MemberContext = MemberContext.MEMBERS_LIST;

  constructor(
    private readonly userService: StudentSelectionService,
    private readonly dialog: MatDialog,
    private router: Router,
    private readonly locationService: LocationService,
    private readonly sessionService: SessionService,
  ) {
    super();
  }

  ngOnInit() {
    this.getUserProfile();
  }

  public getUserProfile(): void {
    this.userLoading = true;
    this.dataSubs.push(
      this.userService.getUserProfile().subscribe((res: GetUserProfileData) => {
        if (res.success && res.user) {
          console.log(this.user?.role);

          this.showError = false;
          this.user = res.user;
          if (this.user.role === EmployeeRole.TENANT_OPERATOR) {
            console.log('istenant');

            this.getLocation(this.user.location);
          }
        } else {
          this.showError = true;
          this.errorMessage = res.message;
          this.user = undefined;
        }
        this.userLoading = false;
      }),
    );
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
          }
        } else {
        }
      });
  }

  public navigateBack() {
    this.router.navigate(['/dashboard']);
  }

  public inviteMember(): void {
    this.dialog.open(InvitePopupComponent, {
      width: '500px',
      panelClass: ['custommodal', 'invitePopup'],
    });
  }

  public changePassword() {
    this.dialog.open(PasswordDialogComponent, {
      width: '500px',
      panelClass: ['custommodal'],
      disableClose: true,
    });
  }

  ngOnDestroy(): void {
    this.clearDataSubs();
  }
}
