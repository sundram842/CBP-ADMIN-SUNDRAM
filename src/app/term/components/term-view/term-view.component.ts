import {
  Component,
  EventEmitter,
  Input,
  OnDestroy,
  Output,
} from '@angular/core';
import {
  TermDetailResponse,
  TermService,
} from '../../data-providers/term.service';
import { MatDialog } from '@angular/material/dialog';
import { TermFrequencyEditComponent } from '../term-frequency-edit/term-frequency-edit.component';
import { TermEditPaycycleComponent } from '../term-edit-paycycle/term-edit-paycycle.component';
import { Term } from '../../models/term.model';
import {
  TermStatus,
  termDetailData,
  termPayCycle,
} from '../../models/constants';
import { TermDetailsEditComponent } from '../term-details-edit/term-details-edit.component';
import { LocationService } from 'src/app/location/data-providers/location.service';
import { Location } from 'src/app/location/models/location';
import { SubscriptionBase } from 'src/app/global/utils/subscription-base';
import { CommonService } from 'src/app/shared/data-providers/common.service';
import { Permission } from 'src/app/global/models/permission';
import { TermPermission } from 'src/app/global/constants/permission-constant';

@Component({
  selector: 'app-term-view',
  templateUrl: './term-view.component.html',
  styleUrls: ['./term-view.component.scss'],
})
export class TermViewComponent extends SubscriptionBase implements OnDestroy {
  public showError?: boolean;

  public errorMessage?: string;

  public termLoading?: boolean;

  public batchDetailData: Term = termDetailData;

  @Output() public TermDetailsEvent = new EventEmitter<Term>();

  @Output() public adminPermisson = new EventEmitter<Permission>();

  public termDetails?: Term;

  @Input({ required: true }) termId?: number;

  public payCycleType = termPayCycle;

  public payCycle?: string;

  public location?: Location;

  public termStatus = TermStatus;

  public permission!: Permission;

  public termPermission = TermPermission;

  constructor(
    private readonly termService: TermService,
    private readonly dialog: MatDialog,
    private readonly locationService: LocationService,
    private readonly commonService: CommonService,
  ) {
    super();
  }

  ngOnInit(): void {
    if (this.termId) {
      this.getTermDetails(this.termId);
    }
    this.setPageTitle();
    this.getAdminPermission();
  }

  private getAdminPermission() {
    this.dataSubs.push(
      this.commonService.getPermissions().subscribe((res) => {
        if (res?.success && res?.responseData) {
          this.permission = res.responseData;
          this.adminPermisson.emit(this.permission);
        }
      }),
    );
  }

  public setPageTitle(): void {
    let title = 'Courses';
    this.commonService.updateHeader({ title: title });
  }

  public getTermDetails(id: number): void {
    this.termLoading = true;
    this.dataSubs.push(
      this.termService
        .getBatchesDeatails(id)
        .subscribe((res: TermDetailResponse) => {
          if (res.success && res.responseData) {
            this.showError = false;
            this.termDetails = res.responseData;
            this.TermDetailsEvent.emit(this.termDetails);
            if (this.termDetails.location)
              this.getLocationList(this.termDetails.location);
          } else {
            this.showError = true;
            this.errorMessage = '';
          }
          this.termLoading = false;
        }),
    );
  }

  getLocationList(id: number) {
    this.dataSubs.push(
      this.locationService.getLocationList().subscribe({
        next: (response) => {
          if (response.success && response.locations) {
            this.location = response.locations.find((loc) => loc.id === id);
          }
        },
      }),
    );
  }

  public editDetails(): void {
    const dialog = this.dialog.open(TermDetailsEditComponent, {
      width: '600px',
      panelClass: ['custommodal'],
      disableClose: true,
      data: this.termDetails,
    });

    this.dataSubs.push(
      dialog.afterClosed().subscribe((result) => {
        if (result && this.termId) {
          this.getTermDetails(this.termId);
        }
      }),
    );
  }

  public editFrequency(): void {
    const dialog = this.dialog.open(TermFrequencyEditComponent, {
      width: '500px',
      panelClass: ['custommodal'],
      disableClose: true,
      data: this.termDetails,
    });
    this.dataSubs.push(
      dialog.afterClosed().subscribe((result) => {
        if (result && this.termId) {
          this.getTermDetails(this.termId);
        }
      }),
    );
  }

  public editPayCycle() {
    this.dialog.open(TermEditPaycycleComponent, {
      width: '500px',
      panelClass: ['custommodal'],
      disableClose: true,
      data: this.termDetails,
    });
  }

  public getCycleName(termDetails: any): string {
    if (!termDetails || !termDetails.payCycle) {
      return '';
    }
    const cycle = this.payCycleType.find(
      (res) => res.id === termDetails.payCycle,
    );
    return cycle ? cycle.name ?? '' : '';
  }

  ngOnDestroy(): void {
    this.clearDataSubs();
  }
}
