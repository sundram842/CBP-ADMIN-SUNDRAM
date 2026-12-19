import { TranslateService } from '@ngx-translate/core';
import { CommonService } from 'src/app/shared/data-providers/common.service';
import { Component, ViewChild, TemplateRef, OnDestroy } from '@angular/core';
import { Subject } from 'rxjs';
import {
  CalendarDateFormatter,
  CalendarEvent,
  CalendarView,
} from 'angular-calendar';
import { MatDialog, MatDialogRef } from '@angular/material/dialog';
import { AttendanceComponent } from '../attendance/attendance.component';
import { MatDrawer } from '@angular/material/sidenav';
import { CustomDateFormatter } from 'src/app/term/components/term-calendar/custom-date-formaterr.provider';
import {
  BatchService,
  ClassDateFilter,
  SessionListResponse,
} from 'src/app/batch/data-providers/batch.service';
import { ActivatedRoute, Router } from '@angular/router';
import { ClassStatusEnum, Session } from '../../models/class.model';
import { ClassDetaislPopupComponent } from 'src/app/batch/components/cancel-class-details-popup/cancel-class-detaisl-popup.component';
import { MatSnackBar } from '@angular/material/snack-bar';
import { AuthenticationService } from 'src/app/core/services/authentication.service';
import { User } from 'src/app/user/models/eligible-user';
import { EmployeeRole } from 'src/app/employee/models/employee-constant';
export enum ClassView {
  LIST_VIEW = 'listView',
  GRID_VIEW = 'gridView',
}

@Component({
  selector: 'app-class-schedule',
  templateUrl: './class-schedule.component.html',
  styleUrls: ['./class-schedule.component.scss'],
  providers: [
    {
      provide: CalendarDateFormatter,
      useClass: CustomDateFormatter,
    },
  ],
})
export class ClassScheduleComponent implements OnDestroy {
  public selectedView: ClassView = ClassView.LIST_VIEW;

  public sessionListEnable: boolean = true;

  public sessionGridEnable: boolean = false;

  @ViewChild('drawer') sidenav!: MatDrawer;

  dataForAttendanceComponent: any;

  public classLoader?: boolean;

  private attendanceRef?: MatDialogRef<AttendanceComponent>;

  public classStatus = ClassStatusEnum;

  constructor(
    private readonly commonService: CommonService,
    private readonly translate: TranslateService,
    private readonly dialog: MatDialog,
    private readonly batchService: BatchService,
    private readonly router: Router,
    private readonly activatedRoute: ActivatedRoute,
    private readonly snackbar: MatSnackBar,
    private authenticationService: AuthenticationService,
  ) {
    this.setPageTitle();
    this.routeSubscribe();
  }

  ngOnInit(): void {
    this.batchService.dialogClose.subscribe(() => {
      this.getUserDetails();
    });
  }

  private routeSubscribe(): void {
    this.activatedRoute.queryParams.subscribe((params) => {
      this.selectedView = (params.view as ClassView) ?? ClassView.LIST_VIEW;
      this.viewDate = params.date ? new Date(Number(params.date)) : new Date();
      this.view = (params.calendarView as CalendarView) ?? CalendarView.Day;
      this.getUserDetails();
    });
  }

  public setPageTitle(): void {
    let title = this.translate.instant('CLASSES.CLASSES');
    this.commonService.updateHeader({ title: title });
  }

  public getSessionListTable(): void {
    this.sessionListEnable = true;
    this.sessionGridEnable = false;
  }

  public getSessionGrid(): void {
    this.sessionListEnable = false;
    this.sessionGridEnable = true;
  }

  @ViewChild('modalContent', { static: true }) modalContent:
    | TemplateRef<any>
    | undefined;

  public view: CalendarView = CalendarView.Day;

  public CalendarView = CalendarView;

  public viewDate: Date = new Date();

  modalData!: {
    action: string;
    event: CalendarEvent;
  };

  public refresh = new Subject<void>();

  public events: Session[] = [];

  public activeDayIsOpen: boolean = true;

  public user!: User;

  public eventTimesChanged(): void {
    this.getSessionList();
    // this.events = this.events.map((iEvent) => {
    //   if (iEvent.id === (event as unknown as Session).id) {
    //     return {
    //       ...event,
    //       start: (event as unknown as Session).startTime,
    //       end: (event as unknown as Session).endTime,
    //     };
    //   }
    //   return iEvent;
    // });
  }

  public handleEvent(event: CalendarEvent<Session> | Session): void {
    if ((event as Session)?.status === this.classStatus.CANCELLED) {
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
          data: event.id,
          panelClass: ['fullscreenpopup', 'classDetailsPopup'],
          disableClose: true,
        });
      }
    } else {
      this.router.navigate(['classes', event.id]);
    }
  }

  public setView(view: CalendarView): void {
    this.view = view;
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
    const diff = startOfWeek.getDate() - dayOfWeek; // Adjust to Monday if Sunday
    startOfWeek.setDate(diff);
    return startOfWeek;
  }

  private getEndOfWeek(date: Date): Date {
    const endOfWeek = new Date(date);
    endOfWeek.setHours(23, 59, 59, 999); // Set time to 23:59:59
    const dayOfWeek = endOfWeek.getDay(); // Get the day of the week (0 = Sunday)
    const diff = endOfWeek.getDate() - dayOfWeek + 6; // Adjust to Sunday if not Sunday
    endOfWeek.setDate(diff);
    return endOfWeek;
  }

  public getUserDetails() {
    this.authenticationService
      .getUserDetails()
      .then((res) => {
        if (res.success && res.user) {
          this.user = res.user;
          if (this.user.role === EmployeeRole.TENANT_INSTRUCTOR) {
            this.getSessionList(this.user.id);
          } else {
            this.getSessionList();
          }
        }
      })
      .catch(() => {});
  }

  public getSessionList(instructorId?: string): void {
    this.classLoader = true;
    let classDateFilter: ClassDateFilter | undefined =
      this.prepareClassDateFilter();
    this.batchService
      .getClassesListByLocation(classDateFilter, instructorId)
      .subscribe((res: SessionListResponse) => {
        if (res.success && res.responseData) {
          this.events = res.responseData;
          this.updateRoute();
        } else {
          this.events = [];
        }
        this.classLoader = false;
      });
  }

  public updateCalendarView(): void {
    this.updateRoute();
  }

  public updateRoute(): void {
    this.attendanceRef?.close();
    this.router.navigate([], {
      queryParams: {
        view: this.selectedView,
        calendarView: this.view,
        date: this.viewDate.getTime(),
      },
      replaceUrl: true,
    });
  }

  public ngOnDestroy(): void {
    this.attendanceRef?.close();
  }
}
