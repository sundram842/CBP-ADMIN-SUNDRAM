import { CommonModule } from '@angular/common';
import { Component, Input, OnDestroy, OnInit } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { RouterModule } from '@angular/router';
import { TranslateService } from '@ngx-translate/core';
import { SessionService } from 'src/app/global/services/session-service/session.service';
import { SubscriptionBase } from 'src/app/global/utils/subscription-base';
import { ChangeLocationComponent } from 'src/app/location/components/change-location/change-location.component';
import { SharedModule } from 'src/app/shared/shared.module';
import { EmployeeRole } from '../models/roles.constant';

@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [CommonModule, SharedModule, RouterModule],
  templateUrl: './sidebar.component.html',
  styleUrls: ['./sidebar.component.scss'],
})
export class AppSidebarComponent
  extends SubscriptionBase
  implements OnInit, OnDestroy
{
  role!: string | null | undefined;

  locationDisplayName!: String;

  @Input({ required: true }) public loginRole?: string;

  public roles = EmployeeRole;

  constructor(
    private translate: TranslateService,
    private readonly dialog: MatDialog,
    private sessionService: SessionService,
  ) {
    super();
  }

  ngOnInit(): void {
    //TODO: need to remove static data
    this.locationDisplayName =
      this.sessionService.getLocationDisplayName() ?? 'Edison NJ';
    this.getLocationUpdate();
  }

  getLocationUpdate(): void {
    this.dataSubs.push(
      this.sessionService.getLocationUpdate().subscribe((response) => {
        if (response) {
          this.locationDisplayName =
            this.sessionService.getLocationDisplayName() ?? 'Edison NJ';
        }
      }),
    );
  }

  changeLocation() {
    this.dialog.open(ChangeLocationComponent, {
      width: '600px',
      panelClass: ['custommodal', 'changelocationPopup'],
      disableClose: true,
    });
  }

  ngOnDestroy(): void {
    this.clearDataSubs();
  }
}
