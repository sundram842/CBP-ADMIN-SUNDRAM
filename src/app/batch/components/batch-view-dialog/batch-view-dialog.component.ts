import { Component, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { MatDialog, MatDialogRef } from '@angular/material/dialog';
import { TranslateService } from '@ngx-translate/core';
import { BatchFrequencyEditComponent } from '../batch-frequency-edit/batch-frequency-edit.component';
import { ActivatedRoute, Router } from '@angular/router';
import { Batch, BatchStatus } from '../../models/batch.model';
import { CancelBatchconfirmationComponent } from 'src/app/batch/components/cancel-batchconfirmation/cancel-batchconfirmation.component';
import { BatchAction } from '../../models/batch-constant';
import { ClassStatusEnum, Session } from 'src/app/class/models/class.model';
import { AttendanceComponent } from 'src/app/class/components/attendance/attendance.component';
import { SubscriptionBase } from 'src/app/global/utils/subscription-base';
import { BatchFormComponent } from '../batch-form/batch-form.component';
import { BatchViewComponent } from '../batch-view/batch-view.component';
import { ClassDetaislPopupComponent } from '../cancel-class-details-popup/cancel-class-detaisl-popup.component';
import { CancelClassDetails } from '../../models/bulk.notifications';
import { ClassService } from 'src/app/class/services/class.service';
import { MatSnackBar } from '@angular/material/snack-bar';
import { CommonService } from 'src/app/shared/data-providers/common.service';
import { Permission } from 'src/app/global/models/permission';
import { BatchPermission } from 'src/app/global/constants/permission-constant';

export interface PeriodicElement {
  date: string;
  day: string;
  time: string;
  instructor: string;
  expectedStudents: string;
  status: string;
}

@Component({
  selector: 'app-batch-view-dialog',
  templateUrl: './batch-view-dialog.component.html',
  styleUrls: ['./batch-view-dialog.component.scss'],
})
export class BatchViewDialogComponent
  extends SubscriptionBase
  implements OnInit, OnDestroy
{
  public batchId!: number;

  public classId!: number;

  public batchDetails?: Batch;

  public BatchCancel = BatchAction;

  public loader = false;

  public selectedTabIndex = 0;

  private attendanceRef?: MatDialogRef<AttendanceComponent>;

  public permission!: Permission;

  @ViewChild(BatchViewComponent) childComponent!: BatchViewComponent;

  public classStatus = ClassStatusEnum;

  public cancelClassDetails?: CancelClassDetails;

  public batchPermission = BatchPermission;

  public batchStatus = BatchStatus;

  public batchAction = BatchAction;

  constructor(
    private dialog: MatDialog,
    private readonly commonService: CommonService,
    private readonly translate: TranslateService,
    private route: Router,
    private readonly classService: ClassService,
    private readonly snackbar: MatSnackBar,
    private readonly activatedRoute: ActivatedRoute, //@Inject(MAT_DIALOG_DATA) public readonly data: Batch,
  ) {
    super();
  }

  ngOnInit(): void {
    this.dataSubs.push(
      this.activatedRoute.params.subscribe((params) => {
        const value = params;
        this.batchId = parseInt(value.id);
      }),
    );
    this.getAdminPermission();
  }

  public compareDates(): boolean {
    const givenDate = new Date(this.batchDetails?.from ?? '');
    const currentDate = new Date();
    return givenDate > currentDate;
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

  public editFrequency(): void {
    this.dialog.open(BatchFrequencyEditComponent, {
      width: '700px',
      panelClass: ['custommodal', 'tabsModal'],
      disableClose: true,
    });
  }

  public cancel(action: string) {
    this.dialog.open(CancelBatchconfirmationComponent, {
      width: '500px',
      panelClass: ['customConformationPopup'],
      disableClose: true,
      data: {
        action: action,
        batchId: this.batchId,
        batchTitle: this.batchDetails?.title,
      },
    });
  }

  public clone() {
    this.dialog.open(BatchFormComponent, {
      width: '900px',
      panelClass: ['fullscreenpopup'],
      disableClose: true,
      data: {
        batchId: this.batchId,
      },
    });
  }

  navigateToBatches() {
    this.route.navigate(['/batches']);
  }

  public handleEvent(event: Session): void {
    this.classId = event?.id;
    if (event?.status === this.classStatus.CANCELLED) {
      if ((event as Session)?.studentsCount === 0) {
        this.snackbar.open(
          this.translate.instant('CLASSES.NO_ENROLLED_STUDENTS'),
          this.translate.instant('GLOBAL.ok'),
          {
            duration: 5000,
          },
        );
      } else {
        this.dialog.open(ClassDetaislPopupComponent, {
          width: '900px',
          data: this.classId,
          panelClass: ['fullscreenpopup', 'classDetailsPopup'],
          disableClose: true,
        });
      }
    } else {
      const routeData = { batchId: this.batchDetails?.id };
      this.route.navigateByUrl(`classes/${event?.id}`, { state: routeData });
    }
  }

  public publishBatch(action: string) {
    const dialogRef = this.dialog.open(CancelBatchconfirmationComponent, {
      width: '500px',
      panelClass: ['customConformationPopup'],
      disableClose: true,
      data: {
        action: action,
        batchId: this.batchId,
      },
    });

    dialogRef.afterClosed().subscribe((result: boolean) => {
      if (result) {
        this.childComponent.dialogClosed.emit();
      }
    });
  }

  public isLongText(text: string): boolean {
    return text.length > 30;
  }

  public ngOnDestroy(): void {
    this.clearDataSubs();
    this.attendanceRef?.close();
  }
}
