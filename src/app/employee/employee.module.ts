import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { EmployeeRoutingModule } from './employee-routing.module';
// import { EmployeeListComponent } from './components/employee-list/employee-list.component';
import { EmployeeDetailsPopupComponent } from './components/employee-details-view/employee-details-view.component';
import { SharedModule } from '../shared/shared.module';
import { AddEmployeePopupComponent } from './components/add-employee-popup/add-employee-popup.component';
import { EmployeeDetailsTabsmodalComponent } from './components/employee-details-tabsmodal/employee-details-tabsmodal.component';

import { EmployeeActiveconfirmationComponent } from './components/employee-activeconfirmation/employee-activeconfirmation.component';
import { InstructorBatchesComponent } from './components/instructor-batches/instructor-batches.component';
import { BatchSharedModule } from '../batch/batch-shared.module';
@NgModule({
  declarations: [
    // EmployeeListComponent,
    EmployeeDetailsPopupComponent,
    AddEmployeePopupComponent,
    EmployeeDetailsTabsmodalComponent,
    EmployeeActiveconfirmationComponent,
    InstructorBatchesComponent,
  ],
  imports: [
    CommonModule,
    EmployeeRoutingModule,
    SharedModule,
    BatchSharedModule,
  ],
})
export class EmployeeModule {}
