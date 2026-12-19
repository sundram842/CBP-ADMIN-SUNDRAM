import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { BatchRoutingModule } from './batch-routing.module';
import { BatchFormComponent } from './components/batch-form/batch-form.component';
import { SharedModule } from '../shared/shared.module';
import { BatchListComponent } from './components/batch-list/batch-list.component';
import { BatchSummaryComponent } from './components/batch-summary/batch-summary.component';
import { BatchTypeComponent } from './components/batch-type/batch-type.component';
import { ClassesComponent } from './components/batch/batch.component';
import { InstructorComponent } from './components/instructor/instructor.component';
import { BatchRulesComponent } from './components/batch-rules/batch-rules.component';
import { BatchFrequencyEditComponent } from './components/batch-frequency-edit/batch-frequency-edit.component';
import { BatchSharedModule } from './batch-shared.module';
import { BatchDetailsEditComponent } from './components/batch-details-edit/batch-details-edit.component';
import { BasePriceEditComponent } from './components/base-price-edit/base-price-edit.component';
import { AddPlansComponent } from './components/add-plans/add-plans.component';
import { CancelBatchconfirmationComponent } from './components/cancel-batchconfirmation/cancel-batchconfirmation.component';
import { CancelReasonComponent } from './components/cancel-reason/cancel-reason.component';
import { ClassSharedModule } from '../class/class-shared.module';

@NgModule({
  declarations: [
    BatchFormComponent,
    BatchListComponent,
    BatchSummaryComponent,
    BatchTypeComponent,
    BatchDetailsEditComponent,
    InstructorComponent,
    BatchRulesComponent,
    BatchFrequencyEditComponent,
    BasePriceEditComponent,
    AddPlansComponent,
    CancelBatchconfirmationComponent,
    CancelReasonComponent,
  ],
  exports: [
    BatchFormComponent,
    BatchListComponent,
    BatchSummaryComponent,
    BatchTypeComponent,
    ClassesComponent,
    BatchDetailsEditComponent,
    InstructorComponent,
    BatchRulesComponent,
    BatchFrequencyEditComponent,
    BasePriceEditComponent,
    CancelBatchconfirmationComponent,
    CancelReasonComponent,
  ],
  imports: [
    CommonModule,
    SharedModule,
    BatchRoutingModule,
    BatchSharedModule,
    ClassSharedModule,
  ],
})
export class BatchModule {}
