import {
  Component,
  EventEmitter,
  Input,
  OnChanges,
  Output,
  SimpleChanges,
  OnDestroy,
} from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import {
  BatchService,
  ClassDateFilter,
  ClassDetails,
  SessionListResponse,
} from '../../data-providers/batch.service';
import { MatTableDataSource } from '@angular/material/table';
import { MatSnackBar } from '@angular/material/snack-bar';
import { CalendarView } from 'angular-calendar';
import { ClassStatusEnum, Session } from 'src/app/class/models/class.model';
import { SubscriptionBase } from 'src/app/global/utils/subscription-base';
import { MatDialog } from '@angular/material/dialog';
import { CancelBatchconfirmationComponent } from '../cancel-batchconfirmation/cancel-batchconfirmation.component';
import { BatchAction, CancelAction } from '../../models/batch-constant';
import { CancelClassDetails } from '../../models/bulk.notifications';
import { Batch } from '../../models/batch.model';
import { SessionColumns } from '../../models/batch-constants';
import { InstructorComponent } from '../instructor/instructor.component';
import { Permission } from 'src/app/global/models/permission';
import {
  CommonService,
  PermissionResponse,
} from 'src/app/shared/data-providers/common.service';
import { ClassPermission } from 'src/app/global/constants/permission-constant';
import { EmployeeRole } from 'src/app/employee/models/employee-constant';
import {
  ClassDetailResponse,
  ClassService,
} from 'src/app/class/services/class.service';

@Component({
  selector: 'app-sessions',
  templateUrl: './sessions.component.html',
  styleUrls: ['./sessions.component.scss'],
})
export class SessionsComponent
  extends SubscriptionBase
  implements OnChanges, OnDestroy
{
  @Input() public batchId?: number;

  @Input() public viewDate?: Date;

  @Input() public view?: CalendarView;

  @Input() public sessions?: Session[];

  @Input() public batchDetails?: Batch;

  @Output() public cancelClassDetails: EventEmitter<CancelClassDetails> =
    new EventEmitter<CancelClassDetails>();

  @Output() public sessionSelect: EventEmitter<Session> =
    new EventEmitter<Session>();

  public dataSource!: MatTableDataSource<Session>;

  public showError?: boolean;

  public errorMessage?: string;

  public classLoader: boolean = false;

  public BatchCancel = BatchAction;

  public classAction = ClassStatusEnum;

  public batchAction = BatchAction;

  public permission!: Permission;

  public classPermission = ClassPermission;

  public employeeRole = EmployeeRole;

  public date = new Date();

  public sessionList: MatTableDataSource<Session> =
    new MatTableDataSource<Session>([]);

  public displayedColumns: string[] = [
    'serialNumber',
    'title',
    'session',
    'day',
    'timings',
    'instructor',
    'students',
    'status',
    'actions',
  ];

  constructor(
    private readonly snackBar: MatSnackBar,
    private readonly translate: TranslateService,
    private readonly batchService: BatchService,
    private readonly matDialog: MatDialog,
    private readonly commonService: CommonService,
    private readonly classService: ClassService,
  ) {
    super();
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes.sessions) {
      this.sessionList.data = changes.sessions.currentValue;
    }
  }

  ngOnInit(): void {
    if (this.batchId) {
      this.displayedColumns = this.displayedColumns.filter(
        (column) =>
          column !== SessionColumns.SERIAL_NUMBER &&
          column !== SessionColumns.TITLE,
      );
      this.getBatchClasses();
      if (
        this.batchDetails?.status === ClassStatusEnum.CANCELLED &&
        (this.batchDetails?.studentsCount ?? 0) > 0
      )
        this.getCancelBatchDetails();
    } else {
      this.displayedColumns.splice(
        this.displayedColumns.findIndex(
          (column) => column === SessionColumns.DAY,
        ),
        1,
      );
    }
    this.batchService.dialogClose.subscribe(() => {
      if (this.batchId) {
        this.getBatchClasses();
      }
    });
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

  public getBatchClasses(): void {
    if (!this.batchId) {
      return;
    }
    this.classLoader = true;
    this.batchService
      .getBatchClasses(this.batchId)
      .subscribe((res: SessionListResponse) => {
        if (res.success && res.responseData) {
          this.sessionList.data = res.responseData;
          this.dataSource = this.sessionList;
        } else {
          this.sessionList.data = [];
        }
        this.classLoader = false;
      });
  }

  public getCancelBatchDetails() {
    if (!this.batchId) {
      return;
    }
    this.classLoader = true;
    this.batchService
      .bulkNotificatonsStatus(this.batchId, CancelAction.CANCEL_BATCH)
      .subscribe((response: ClassDetails) => {
        if (response.success && response.responseData) {
          this.cancelClassDetails.emit(response.responseData);
        } else {
          if (response?.message === this.batchAction.UNENROLLED) {
            this.snackBar.open(
              this.translate.instant('CLASSES.UNENROLLED'),
              this.translate.instant('GLOBAL.ok'),
              {
                duration: 5000,
              },
            );
          } else {
            this.snackBar.open(
              this.translate.instant('GLOBAL.ERROR'),
              this.translate.instant('GLOBAL.ok'),
              {
                duration: 5000,
              },
            );
          }
        }
        this.classLoader = false;
      });
  }

  public prepareClassDateFilter(): ClassDateFilter | undefined {
    if (!this.view || !this.viewDate) {
      return undefined;
    }
    if (this.view === CalendarView.Day) {
      const dateFrom = new Date(this.viewDate);
      dateFrom.setHours(0, 0, 0, 0);
      const dateTo = new Date(this.viewDate);
      dateTo.setHours(23, 59, 59, 999);
      return {
        dateFrom,
        dateTo,
        limit: 100,
      };
    } else {
      return {
        dateFrom: this.getStartOfWeek(new Date(this.viewDate)),
        dateTo: this.getEndOfWeek(new Date(this.viewDate)),
        limit: 100,
      };
    }
  }

  private getStartOfWeek(date: Date): Date {
    const startOfWeek = new Date(date);
    startOfWeek.setHours(0, 0, 0, 0); // Set time to 00:00:00
    const dayOfWeek = startOfWeek.getDay(); // Get the day of the week (0 = Sunday)
    const diff = startOfWeek.getDate() - dayOfWeek + (dayOfWeek === 0 ? -6 : 1); // Adjust to Monday if Sunday
    startOfWeek.setDate(diff);
    return startOfWeek;
  }

  private getEndOfWeek(date: Date): Date {
    const endOfWeek = new Date(date);
    endOfWeek.setHours(23, 59, 59, 999); // Set time to 23:59:59
    const dayOfWeek = endOfWeek.getDay(); // Get the day of the week (0 = Sunday)
    const diff = endOfWeek.getDate() - dayOfWeek + (dayOfWeek === 0 ? -6 : 7); // Adjust to Sunday if not Sunday
    endOfWeek.setDate(diff);
    return endOfWeek;
  }

  public cancelSession(action: string, element: Session): void {
    this.matDialog.open(CancelBatchconfirmationComponent, {
      width: '500px',
      panelClass: ['customConformationPopup'],
      disableClose: true,
      data: {
        action: action,
        batchId: element.id,
        batchTitle: element.title,
      },
    });
  }

  public getSessionList(): void {
    this.classLoader = true;
    let classDateFilter: ClassDateFilter | undefined =
      this.prepareClassDateFilter();
    this.batchService
      .getClassesListByLocation(classDateFilter)
      .subscribe((res: SessionListResponse) => {
        if (res.success && res.responseData) {
          this.sessionList = new MatTableDataSource<Session>(res.responseData);
          this.dataSource = this.sessionList;
        } else {
          this.sessionList.data = [];
        }
        this.classLoader = false;
      });
  }

  public openStartClassPopup(action: string, id: number, from: Date) {
    this.matDialog.open(CancelBatchconfirmationComponent, {
      width: '500px',
      panelClass: ['customConformationPopup'],
      disableClose: true,
      data: {
        action: action,
        featureDate: from,
        id: id,
      },
    });
  }

  public changeInstructor(element: Session): void {
    this.matDialog
      .open(InstructorComponent, {
        width: '650px',
        panelClass: ['custommodal', 'changeInstructorPopup'],
        disableClose: true,
        data: {
          classDetails: element,
        },
      })
      .afterClosed()
      .subscribe((value) => {
        if (value) {
          this.batchService.triggerDialogClosed();
        }
      });
  }

  public enableTrialClass(classId: number) {
    this.classLoader = false;

    this.dataSubs.push(
      this.classService
        .enableTrialClass(classId)
        .subscribe((responseData: ClassDetailResponse) => {
          if (responseData && responseData?.success) {
            this.getSessionList();
          } else {
            if (responseData?.message) {
              switch (responseData?.message) {
                case 'error_batch_first_class_already_trial_allowed':
                  this.snackBar.open(
                    this.translate.instant('CLASSES.BATCH_TRIAL_ERROR'),
                    this.translate.instant('GLOBAL.ok'),
                    {
                      duration: 5000,
                    },
                  );
                  break;
                default:
                  this.snackBar.open(
                    this.translate.instant('GLOBAL.ERROR'),
                    this.translate.instant('GLOBAL.ok'),
                    {
                      duration: 5000,
                    },
                  );
              }
            } else {
              this.snackBar.open(
                this.translate.instant('GLOBAL.ERROR'),
                this.translate.instant('GLOBAL.ok'),
                {
                  duration: 5000,
                },
              );
            }
          }
          this.classLoader = false;
        }),
    );
  }

  // public cancelSession(): void {
  //   // this.batchService
  //   //   .cancelSession(id)
  //   //   .subscribe((res: SessionListResponse) => {
  //   //     if (res.success) {
  //   //       this.snackBar.open(
  //   //         this.translate.instant('session cancelled'),
  //   //         this.translate.instant('GLOBAL.ok'),
  //   //         { duration: 5000 },
  //   //       );
  //   //     } else {
  //   //       this.showError = true;
  //   //       this.errorMessage = res.message;
  //   //       this.translate.instant('Failed to cancel the session');
  //   //     }
  //   //   });
  // }

  ngOnDestroy(): void {
    this.clearDataSubs();
  }
}
