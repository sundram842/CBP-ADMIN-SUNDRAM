import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { ClassRoutingModule } from './class-routing.module';
import { ClassScheduleComponent } from './components/class-schedule/class-schedule.component';
import { SharedModule } from '../shared/shared.module';
import { ClassCalendarComponent } from './components/class-calendar/class-calendar.component';
import { CalendarModule, DateAdapter } from 'angular-calendar';
import { adapterFactory } from 'angular-calendar/date-adapters/date-fns';
import { AttendanceComponent } from './components/attendance/attendance.component';
import { StudentListComponent } from './components/student-list/student-list.component';
import { AssignStudentPopupComponent } from './components/assign-student-popup/assign-student-popup.component';
import { AbsentStudentPopupComponent } from './components/absent-student-popup/absent-student-popup.component';
import { StudentViewDialogComponent } from './components/student-view-dialog/student-view-dialog.component';
import { StudentDetailsComponent } from './components/student-details/student-details.component';
import { StudentAttendanceListComponent } from './components/student-attendance-list/student-attendance-list.component';
import { StudentRewardFormComponent } from './components/student-reward-form/student-reward-form.component';
import { StudentRewardsComponent } from './components/student-rewards/student-rewards.component';
import { StudentImageUplodComponent } from './components/student-image-uplod/student-image-uplod.component';
import { BatchSharedModule } from '../batch/batch-shared.module';
import { EmployeeSharedModule } from '../employee/employee-shared.module';
import { ClassSharedModule } from './class-shared.module';
import { ClassService } from './services/class.service';
import { ClassViewDialogComponent } from './components/class-view-dialog/class-view-dialog.component';
import { ClassViewComponent } from './components/class-view/class-view.component';
import { ClassUpdatesComponent } from './components/class-updates/class-updates.component';
import { PostClassUpdatesFormComponent } from './components/post-class-updates-form/post-class-updates-form.component';
import { MomentModule } from 'ngx-moment';
import { StudentOrdersComponent } from './components/student-orders/student-orders.component';
import { StudentEnrollmentDetailsComponent } from './components/student-enrollment-details/student-enrollment-details.component';
import { AddStudentPopupComponent } from './components/add-student-popup/add-student-popup.component';
@NgModule({
  declarations: [
    ClassScheduleComponent,
    ClassCalendarComponent,
    AttendanceComponent,
    StudentListComponent,
    AssignStudentPopupComponent,
    AbsentStudentPopupComponent,
    StudentViewDialogComponent,
    StudentDetailsComponent,
    StudentAttendanceListComponent,
    StudentRewardFormComponent,
    StudentRewardsComponent,
    StudentImageUplodComponent,
    ClassViewDialogComponent,
    ClassViewComponent,
    ClassUpdatesComponent,
    PostClassUpdatesFormComponent,
    StudentOrdersComponent,
    StudentEnrollmentDetailsComponent,
    AddStudentPopupComponent,
  ],
  imports: [
    CommonModule,
    ClassSharedModule,
    ClassRoutingModule,
    MomentModule,
    SharedModule,
    BatchSharedModule,
    EmployeeSharedModule,
    CalendarModule.forRoot({
      provide: DateAdapter,
      useFactory: adapterFactory,
    }),
  ],
  providers: [ClassService],
})
export class ClassModule {}
