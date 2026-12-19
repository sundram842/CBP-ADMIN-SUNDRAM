import { Component, Input } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { AssignStudentPopupComponent } from '../assign-student-popup/assign-student-popup.component';
import { StudentViewDialogComponent } from '../student-view-dialog/student-view-dialog.component';
import { AttendanceResponse, ClassService } from '../../services/class.service';
import { EnrollmentListResponse } from 'src/app/batch/data-providers/batch.service';
import { EnrollmentDetails } from 'src/app/batch/models/enrollment-list-constant';
import { MatSnackBar } from '@angular/material/snack-bar';
import { TranslateService } from '@ngx-translate/core';
import { MatRadioChange } from '@angular/material/radio';
import {
  ClassAttendanceEnum,
  ClassStatusEnum,
  Session,
  StudentAttendance,
} from '../../models/class.model';
import { SubscriptionBase } from 'src/app/global/utils/subscription-base';
import { CancelBatchconfirmationComponent } from 'src/app/batch/components/cancel-batchconfirmation/cancel-batchconfirmation.component';
import { Attendance, StudentSource } from 'src/app/batch/models/batch-constant';
import { Permission } from 'src/app/global/models/permission';
import { ClassPermission } from 'src/app/global/constants/permission-constant';
import { Student } from 'src/app/student/models/student-constant';
import { AddStudentPopupComponent } from '../add-student-popup/add-student-popup.component';
@Component({
  selector: 'app-attendance',
  templateUrl: './attendance.component.html',
  styleUrls: ['./attendance.component.scss'],
})
export class AttendanceComponent extends SubscriptionBase {
  public classStudents?: EnrollmentDetails[];

  @Input({ required: true }) public classDetails!: Session;

  @Input({ required: true }) public permission!: Permission;

  public loader = false;

  public classAttendance?: StudentAttendance[];

  public marked: boolean = false;

  public studentSource = StudentSource;

  public classPermission = ClassPermission;

  @Input({ required: true }) public sessionId!: number;

  public currentDate: Date = new Date();

  public classDate!: Date;

  constructor(
    private readonly snackBar: MatSnackBar,
    private readonly translateService: TranslateService,
    private readonly dialog: MatDialog,
    private readonly classService: ClassService,
    private readonly translate: TranslateService,
  ) {
    super();
  }

  ngOnInit(): void {
    this.getClassStudents();
    this.classService.dialogClose.subscribe(() => {
      this.getClassStudents();
    });
    this.classDate = new Date(this.classDetails?.start);
  }

  private getClassStudents(): void {
    this.loader = true;
    this.dataSubs.push(
      this.classService
        .getClassStudents(this.sessionId)
        .subscribe((response: EnrollmentListResponse) => {
          if (response.success) {
            this.classStudents = response.responseData;
            this.getClassAttendance();
            this.udpateClassAttendance();
          } else {
            this.showSnackbarMessage(response.message ?? 'GLOBAL.ERROR');
          }
        }),
    );
  }

  private showSnackbarMessage(msg: string, duration: number = 5000) {
    if (msg)
      this.snackBar.open(
        this.translateService.instant(msg),
        this.translateService.instant('GLOBAL.CLOSE'),
        {
          duration,
        },
      );
  }

  public saveAttendance(event: MatRadioChange, student: EnrollmentDetails) {
    if (this.classDetails.status === ClassStatusEnum.YET_TO_START) {
      if (this.marked) {
        this.markedAttendance(event, student);
        return;
      }
      this.dialog
        .open(CancelBatchconfirmationComponent, {
          width: '500px',
          panelClass: ['customConformationPopup', 'markAttendencePopup'],
          disableClose: true,
          data: {
            action: Attendance.YET_TO_START,
          },
        })
        .afterClosed()
        .subscribe((value) => {
          if (value) {
            this.markedAttendance(event, student);
            this.marked = true;
          } else {
            event.source.checked = false;
          }
        });
    } else if (this.classDetails.status === ClassStatusEnum.COMPLETED) {
      if (this.marked) {
        this.markedAttendance(event, student);
        return;
      }
      this.dialog
        .open(CancelBatchconfirmationComponent, {
          width: '500px',
          panelClass: ['customConformationPopup', 'markAttendencePopup'],
          disableClose: true,
          data: {
            action: Attendance.COMPLETED,
          },
        })
        .afterClosed()
        .subscribe((value) => {
          if (value) {
            this.markedAttendance(event, student);
            this.marked = true;
          }
        });
    } else {
      this.markedAttendance(event, student);
      event.source.checked = false;
    }
  }

  private markedAttendance(event: MatRadioChange, student: EnrollmentDetails) {
    this.loader = true;
    this.dataSubs.push(
      this.classService
        .saveClassAttendance(this.classDetails.id, [
          {
            studentId: student.id,
            attendance: event.value as ClassAttendanceEnum,
          },
        ])
        .subscribe((response: AttendanceResponse) => {
          if (response.success) {
            this.getClassAttendance();
          } else {
            this.snackBar.open(
              this.translate.instant('GLOBAL.ERROR'),
              this.translate.instant('GLOBAL.ok'),
              { duration: 5000 },
            );
          }
          this.loader = false;
        }),
    );
  }

  public getClassAttendance(): void {
    this.loader = true;
    this.dataSubs.push(
      this.classService
        .getClassAttendance(this.sessionId)
        .subscribe((response) => {
          if (response.success) {
            this.classAttendance = response.attendance;
            this.udpateClassAttendance();
          } else if (!response.success && response.message) {
            this.showSnackbarMessage(`CLASSES.ERROR.${response.message}`);
          }
          this.loader = false;
        }),
    );
  }

  private udpateClassAttendance(): void {
    if (!this.classAttendance || !this.classStudents) {
      return;
    }

    this.classStudents = this.classStudents.map((student) => {
      return {
        ...student,
        ...{
          attendanceStatus: this.classAttendance?.find(
            (attendance) => attendance.studentId === student.id,
          )?.attendanceStatus,
        },
      } as EnrollmentDetails;
    });
  }

  public assignStudents() {
    this.dialog.open(AssignStudentPopupComponent, {
      width: '800px',
      panelClass: ['custommodal'],
      disableClose: true,
    });
  }

  public openStudentView(studentId: string): void {
    this.dialog.open(StudentViewDialogComponent, {
      width: '1000px',
      disableClose: true,
      data: {
        studentId: studentId,
        classId: this.sessionId,
        className: this.classDetails?.title,
        permission: this.permission,
        context: Student.ATTENDANCE,
      },
      panelClass: [
        'custommodal',
        'tabsModal',
        'membersViewPopup',
        'studentViewTabsModal',
      ],
    });
  }

  public addStudent() {
    const dialog = this.dialog.open(AddStudentPopupComponent, {
      width: '850px',
      panelClass: ['fullscreenpopup', 'addStudentPopup'],
      disableClose: true,
      data: this.classDetails,
    });

    this.dataSubs.push(
      dialog.afterClosed().subscribe((response) => {
        if (response) {
          this.getClassStudents();
        }
      }),
    );
  }

  ngOnDestroy(): void {
    this.clearDataSubs();
  }
}
