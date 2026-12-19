import {
  Component,
  Inject,
  OnDestroy,
  QueryList,
  ViewChild,
  ViewChildren,
} from '@angular/core';
import { StudentRewardFormComponent } from '../student-reward-form/student-reward-form.component';
import { MAT_DIALOG_DATA, MatDialog } from '@angular/material/dialog';
import { MatTab, MatTabChangeEvent, MatTabGroup } from '@angular/material/tabs';
import { Permission } from 'src/app/global/models/permission';
import { TranslateService } from '@ngx-translate/core';
import { SubscriptionBase } from 'src/app/global/utils/subscription-base';
import { CommonService } from 'src/app/shared/data-providers/common.service';

interface StudentDialogData {
  studentId: string;
  classId: number;
  className: string;
  permission: Permission;
  context: string;
}

@Component({
  selector: 'app-student-view-dialog',
  templateUrl: './student-view-dialog.component.html',
  styleUrls: ['./student-view-dialog.component.scss'],
})
export class StudentViewDialogComponent
  extends SubscriptionBase
  implements OnDestroy
{
  public studentDisplayName!: string;

  public loader: boolean = true;

  //public className!: string;
  public selectedTab: number = 0;

  public errorMessage?: string;

  public selectedIndex?: number;

  @ViewChild('tabGroup') tabGroup!: MatTabGroup;

  @ViewChildren(MatTab) tabs!: QueryList<MatTab>;

  public permission!: Permission;

  constructor(
    @Inject(MAT_DIALOG_DATA) public data: StudentDialogData,
    private dialog: MatDialog,
    private readonly translate: TranslateService,
    private readonly commonService: CommonService,
  ) {
    super();
  }

  ngOnInit(): void {
    this.setRewardsTabIndex();
    this.getAdminPermission();
  }

  public receiveStudentName(event: string) {
    this.studentDisplayName = event;
  }

  public addReward() {
    this.dialog.open(StudentRewardFormComponent, {
      width: '500px',
      disableClose: true,
    });
  }

  public setRewardsTabIndex() {
    const tabs: QueryList<MatTab> = this.tabGroup?._allTabs;
    tabs?.forEach((tab, index) => {
      if (tab.textLabel === this.translate.instant('STUDENT_DETAILS.REWARDS')) {
        this.tabGroup.selectedIndex = index;
      }
    });
  }

  public onTabChange(event: MatTabChangeEvent) {
    this.selectedTab = event.index;
  }

  private getAdminPermission() {
    this.dataSubs.push(
      this.commonService.getPermissions().subscribe((res) => {
        if (res?.success && res?.responseData) {
          this.permission = res.responseData;
        }
      }),
    );
  }

  ngOnDestroy(): void {
    this.clearDataSubs();
  }
}
