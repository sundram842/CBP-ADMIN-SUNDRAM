import { Component, OnDestroy, ViewChild } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { CommonService } from 'src/app/shared/data-providers/common.service';
import { BatchFormComponent } from '../batch-form/batch-form.component';
import {
  BatchListResponse,
  BatchService,
} from '../../data-providers/batch.service';
import { MatTableDataSource } from '@angular/material/table';
import { Batch } from '../../models/batch.model';
import { ClassesComponent } from '../batch/batch.component';
import { Session } from 'src/app/class/models/class.model';
import { SubscriptionBase } from 'src/app/global/utils/subscription-base';
import { Permission } from 'src/app/global/models/permission';
import { BatchPermission } from 'src/app/global/constants/permission-constant';
import { User } from 'src/app/user/models/eligible-user';
import { EmployeeRole } from 'src/app/employee/models/employee-constant';

@Component({
  selector: 'app-batch-list',
  templateUrl: './batch-list.component.html',
  styleUrls: ['./batch-list.component.scss'],
})
export class BatchListComponent extends SubscriptionBase implements OnDestroy {
  public sessionListEnable: boolean = true;

  public classListEnable: boolean = false;

  public dataSource?: MatTableDataSource<Batch>;

  public classesList?: MatTableDataSource<Batch>;

  public sessionList?: MatTableDataSource<Session>;

  public loader: boolean = false;

  public displayedColumns: string[] = [];

  public isContent: boolean = true;

  public permission!: Permission;

  public batchPermission = BatchPermission;

  public userDetails?: User;

  public employeeRole = EmployeeRole;

  @ViewChild('batchList', { static: false }) batchList!: ClassesComponent;

  constructor(
    private readonly commonService: CommonService,
    public readonly dialog: MatDialog,
    private readonly batchService: BatchService,
  ) {
    super();
    this.setPageTitle();
  }

  ngOnInit() {
    this.getAdminPermission();
  }

  private getAdminPermission() {
    this.dataSubs.push(
      this.commonService.getPermissions().subscribe((res) => {
        if (res?.success && res?.responseData) {
          this.permission = res.responseData;
        }
      }),
    );
  }

  public setPageTitle(): void {
    let title = 'Classes';
    this.commonService.updateHeader({ title: title });
  }

  public addClass(): void {
    this.dataSubs.push(
      this.dialog
        .open(BatchFormComponent, {
          width: '900px',
          // height:'calc(100vh - 300px)',
          panelClass: ['fullscreenpopup'],
          disableClose: true,
        })
        .afterClosed()
        .subscribe((data: boolean) => {
          if (data) {
            this.batchList.getClassesList();
          }
        }),
    );
  }

  public getClassesList(batchId: number): void {
    this.loader = true;
    this.dataSubs.push(
      this.batchService
        .getClassesList(batchId)
        .subscribe((res: BatchListResponse) => {
          if (res.success && res.responseData) {
            this.classesList = new MatTableDataSource<Batch>(res.responseData);
            this.dataSource = this.classesList;
          } else {
            if (this.classesList) {
              this.classesList.data = [];
            }
          }
          this.loader = false;
        }),
    );
  }

  public getSessionListTable(): void {
    this.sessionListEnable = true;
    this.classListEnable = false;
  }

  public getClassListTable(): void {
    this.sessionListEnable = false;
    this.classListEnable = true;
  }

  public receiveContent(evemt: boolean) {
    this.isContent = evemt;
  }

  ngOnDestroy(): void {
    this.clearDataSubs();
  }
}
