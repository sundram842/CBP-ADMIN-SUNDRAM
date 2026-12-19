import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SharedModule } from '../shared/shared.module';
import { LeaveRequestsRoutingModule } from './leave-requests-routing.module';
import { LeaveRequestsListComponent } from './components/leave-requests-list/leave-requests-list.component';
import { LeaveRequestsDetailsPopupComponent } from './components/leave-requests-details-popup/leave-requests-details-popup.component';
import { EnrollmentDetailsPopupComponent } from './components/enrollment-details-popup/enrollment-details-popup.component';
import { LeaveRequestApproveConformationPopupComponent } from './components/leave-request-approve-conformation-popup/leave-request-approve-conformation-popup.component';
import { RejectReasonsPopupComponent } from './components/reject-reasons-popup/reject-reasons-popup.component';

@NgModule({
  declarations: [
    LeaveRequestsListComponent,
    LeaveRequestsDetailsPopupComponent,
    EnrollmentDetailsPopupComponent,
    LeaveRequestApproveConformationPopupComponent,
    RejectReasonsPopupComponent,
  ],
  imports: [CommonModule, LeaveRequestsRoutingModule, SharedModule],
})
export class LeaveRequestsModule {}
