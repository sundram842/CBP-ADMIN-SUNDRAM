import { Component } from '@angular/core';
import { CommonService } from 'src/app/shared/data-providers/common.service';
import { MatDialog } from '@angular/material/dialog';
import { LeaveRequestsDetailsPopupComponent } from '../leave-requests-details-popup/leave-requests-details-popup.component';

export interface PeriodicElement {
  studentname: string;
  from: string;
  to: string;
  requestedon: string;
  days: string;
  status: string;
}

const ELEMENT_DATA: PeriodicElement[] = [
  {
    studentname: 'John McCullum Singh',
    from: 'Jul 28, 2023',
    to: 'Jul 28, 2023',
    requestedon: 'Jul 27, 2023',
    days: '1 day',
    status: 'pending',
  },
  {
    studentname: 'John McCullum Singh',
    from: 'Jul 28, 2023',
    to: 'Jul 28, 2023',
    requestedon: 'Jul 27, 2023',
    days: '1 day',
    status: 'pending',
  },
  {
    studentname: 'John McCullum Singh',
    from: 'Jul 28, 2023',
    to: 'Jul 28, 2023',
    requestedon: 'Jul 27, 2023',
    days: '1 day',
    status: 'pending',
  },
  {
    studentname: 'John McCullum Singh',
    from: 'Jul 28, 2023',
    to: 'Jul 28, 2023',
    requestedon: 'Jul 27, 2023',
    days: '1 day',
    status: 'pending',
  },
  {
    studentname: 'John McCullum Singh',
    from: 'Jul 28, 2023',
    to: 'Jul 28, 2023',
    requestedon: 'Jul 27, 2023',
    days: '1 day',
    status: 'pending',
  },
  {
    studentname: 'John McCullum Singh',
    from: 'Jul 28, 2023',
    to: 'Jul 28, 2023',
    requestedon: 'Jul 27, 2023',
    days: '1 day',
    status: 'pending',
  },
  {
    studentname: 'John McCullum Singh',
    from: 'Jul 28, 2023',
    to: 'Jul 28, 2023',
    requestedon: 'Jul 27, 2023',
    days: '1 day',
    status: 'pending',
  },
  {
    studentname: 'John McCullum Singh',
    from: 'Jul 28, 2023',
    to: 'Jul 28, 2023',
    requestedon: 'Jul 27, 2023',
    days: '1 day',
    status: 'pending',
  },
  {
    studentname: 'John McCullum Singh',
    from: 'Jul 28, 2023',
    to: 'Jul 28, 2023',
    requestedon: 'Jul 27, 2023',
    days: '1 day',
    status: 'pending',
  },
  {
    studentname: 'John McCullum Singh',
    from: 'Jul 28, 2023',
    to: 'Jul 28, 2023',
    requestedon: 'Jul 27, 2023',
    days: '1 day',
    status: 'pending',
  },
];

@Component({
  selector: 'app-leave-requests-list',
  templateUrl: './leave-requests-list.component.html',
  styleUrls: ['./leave-requests-list.component.scss'],
})
export class LeaveRequestsListComponent {
  displayedColumns: string[] = [
    'studentname',
    'from',
    'to',
    'requestedon',
    'days',
    'status',
  ];

  public showError: boolean = true;

  dataSource = ELEMENT_DATA;

  constructor(
    private readonly commonService: CommonService,
    private dialog: MatDialog,
  ) {
    this.setPageTitle();
  }

  public setPageTitle(): void {
    let title = 'Leave Requests';
    this.commonService.updateHeader({ title: title });
  }

  public leaveRequestDetails(): void {
    this.dialog.open(LeaveRequestsDetailsPopupComponent, {
      width: '700px',
      panelClass: ['custommodal', 'leaveRequestDetailsPopup'],
    });
  }
}
