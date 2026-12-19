import { Component } from '@angular/core';
import { EnrollmentDetailsPopupComponent } from '../enrollment-details-popup/enrollment-details-popup.component';
import { LeaveRequestApproveConformationPopupComponent } from '../leave-request-approve-conformation-popup/leave-request-approve-conformation-popup.component';
import { MatDialog } from '@angular/material/dialog';
import { RejectReasonsPopupComponent } from '../reject-reasons-popup/reject-reasons-popup.component';

@Component({
  selector: 'app-leave-requests-details-popup',
  templateUrl: './leave-requests-details-popup.component.html',
  styleUrls: ['./leave-requests-details-popup.component.scss'],
})
export class LeaveRequestsDetailsPopupComponent {
  constructor(private dialog: MatDialog) {}

  classes = [
    { name: 'Bollywood on Tuesday', count: 1 },
    { name: 'Hip-Hop crew', count: 1 },
  ];

  details = [
    { label: 'From', value: 'Jul 28, 2023' },
    { label: 'To', value: 'Jul 28, 2023' },
    { label: 'Days', value: '1 Day(s)' },
    { label: 'Reason', value: 'Medical Emergency' },
    { label: 'Requested On', value: 'Jul 27, 2023' },
    { label: 'Requested By', value: 'Mishra' },
    { label: 'Tags', value: 'Pending' },
  ];

  public enrollmentDetailsPopup(): void {
    this.dialog.open(EnrollmentDetailsPopupComponent, {
      width: '600px',
      panelClass: ['custommodal', 'enrollmentBatchDetailsPopup'],
    });
  }

  public approveConformationPopup(): void {
    this.dialog.open(LeaveRequestApproveConformationPopupComponent, {
      width: '450px',
      panelClass: ['custommodal', 'leaveRequestApproveConformationPopup'],
    });
  }

  public rejectReasonSelectionPopup(): void {
    this.dialog.open(RejectReasonsPopupComponent, {
      width: '450px',
      panelClass: ['custommodal'],
    });
  }
}
