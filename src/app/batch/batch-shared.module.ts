import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SharedModule } from 'src/app/shared/shared.module';
import { BatchViewDialogComponent } from './components/batch-view-dialog/batch-view-dialog.component';
import { BatchViewComponent } from './components/batch-view/batch-view.component';
import { EnrollmentsComponent } from './components/enrollments/enrollments.component';
import { ClassesComponent } from './components/batch/batch.component';
import { WeekRecurenceComponent } from './components/week-recurence/week-recurence.component';
import { EligibilityCriteriaEditComponent } from './components/eligibility-criteria-edit/eligibility-criteria-edit.component';
import { ClassSharedModule } from '../class/class-shared.module';
import { ScheduleDetailsComponent } from './components/schedule-details/schedule-details.component';
import { ClassDetaislPopupComponent } from './components/cancel-class-details-popup/cancel-class-detaisl-popup.component';
import { EnrolledStudentsListComponent } from './components/enrolled-students-list/enrolled-students-list.component';

@NgModule({
  declarations: [
    BatchViewDialogComponent,
    BatchViewComponent,
    EnrollmentsComponent,
    ClassesComponent,
    WeekRecurenceComponent,
    EligibilityCriteriaEditComponent,
    ScheduleDetailsComponent,
    ClassDetaislPopupComponent,
    EnrolledStudentsListComponent,
  ],
  imports: [CommonModule, SharedModule, ClassSharedModule],
  exports: [
    BatchViewDialogComponent,
    BatchViewComponent,
    EnrollmentsComponent,
    ClassesComponent,
    WeekRecurenceComponent,
    EligibilityCriteriaEditComponent,
    ScheduleDetailsComponent,
    ClassDetaislPopupComponent,
    EnrolledStudentsListComponent,
  ],
})
export class BatchSharedModule {}
