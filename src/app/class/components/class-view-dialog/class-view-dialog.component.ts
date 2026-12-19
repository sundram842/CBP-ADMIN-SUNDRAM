import { Component } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { SubscriptionBase } from 'src/app/global/utils/subscription-base';
import { ClassStatusEnum, Session } from '../../models/class.model';
import { MatDialog } from '@angular/material/dialog';
import { CancelBatchconfirmationComponent } from 'src/app/batch/components/cancel-batchconfirmation/cancel-batchconfirmation.component';
import { BatchAction } from 'src/app/batch/models/batch-constant';
import { ClassService } from '../../services/class.service';
import {
  CommonService,
  PermissionResponse,
} from 'src/app/shared/data-providers/common.service';
import { Permission } from 'src/app/global/models/permission';
import { ClassPermission } from 'src/app/global/constants/permission-constant';

@Component({
  selector: 'app-class-view-dialog',
  templateUrl: './class-view-dialog.component.html',
  styleUrls: ['./class-view-dialog.component.scss'],
})
export class ClassViewDialogComponent extends SubscriptionBase {
  public selectedTabIndex: number = 0;

  public classId!: number;

  public classDetails!: Session;

  public classAction = ClassStatusEnum;

  public instructorId!: string;

  public classCancel = BatchAction;

  public commentCount!: number;

  public permission!: Permission;

  public classPermission = ClassPermission;

  constructor(
    private readonly route: Router,
    private readonly activatedRoute: ActivatedRoute,
    private readonly dialog: MatDialog,
    private readonly classService: ClassService,
    private readonly commonService: CommonService,
  ) {
    super();
  }

  ngOnInit(): void {
    this.dataSubs.push(
      this.activatedRoute.params.subscribe((params) => {
        const id = parseInt(params.id);
        this.classId = id;
      }),
    );
    this.getAdminPermission();
  }

  private getAdminPermission() {
    this.dataSubs.push(
      this.commonService
        .getPermissions()
        .subscribe((res: PermissionResponse) => {
          if (res?.success && res?.responseData) {
            this.permission = res.responseData;
          }
        }),
    );
  }

  public getClassDetails(event: Session) {
    this.classDetails = event;
    if (event?.instructor?.id) this.instructorId = event?.instructor?.id;
  }

  public cancelSession(action: string, element: Session): void {
    this.dialog
      .open(CancelBatchconfirmationComponent, {
        width: '500px',
        panelClass: ['customConformationPopup'],
        disableClose: true,
        data: {
          action: action,
          batchId: element?.id,
          batchTitle: element?.title,
        },
      })
      .afterClosed()
      .subscribe((value) => {
        if (value) this.classService.triggerDialogClosed();
      });
  }

  public openStartClassPopup(action: string, id: number, from: Date) {
    this.dialog
      .open(CancelBatchconfirmationComponent, {
        width: '500px',
        panelClass: ['customConformationPopup'],
        disableClose: true,
        data: {
          action: action,
          featureDate: from,
          id: id,
        },
      })
      .afterClosed()
      .subscribe((value) => {
        if (value) this.classService.triggerDialogClosed();
      });
  }

  public navigateToBatches() {
    const receivedData = history.state;
    if (receivedData.batchId)
      this.route.navigate(['/batches', receivedData.batchId]);
    else this.route.navigate(['classes']);
  }

  public classNotifications(event: any) {
    this.classDetails.classNotifications = event ?? 0;
  }
}
