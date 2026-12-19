import { Component, ElementRef, ViewChild } from '@angular/core';
import { UntypedFormControl } from '@angular/forms';
import { MatTableDataSource } from '@angular/material/table';
import {
  BatchListResponse,
  BatchService,
  StudentsListResponse,
} from 'src/app/batch/data-providers/batch.service';
import { Batch } from 'src/app/batch/models/batch.model';
import { SubscriptionBase } from 'src/app/global/utils/subscription-base';
import { Students } from '../../models/student';
import { MatSnackBar } from '@angular/material/snack-bar';
import { TranslateService } from '@ngx-translate/core';
import { StudentViewDialogComponent } from 'src/app/class/components/student-view-dialog/student-view-dialog.component';
import { MatDialog } from '@angular/material/dialog';
import { Student } from '../../models/student-constant';
import { MatSelect } from '@angular/material/select';
import { CommonService } from 'src/app/shared/data-providers/common.service';
import { StudentRewardFormComponent } from 'src/app/class/components/student-reward-form/student-reward-form.component';
import { Permission } from 'src/app/global/models/permission';
import { RewardPermission } from 'src/app/global/constants/permission-constant';
export interface PeriodicElement {
  name: string;
  id: string;
  email: string;
  status: string;
}
@Component({
  selector: 'app-student-list',
  templateUrl: './student-list.component.html',
  styleUrls: ['./student-list.component.scss'],
})
export class StudentListComponent extends SubscriptionBase {
  public batchList: number[] = [];

  @ViewChild(MatSelect) matSelect!: MatSelect;

  @ViewChild('input', { static: false })
  inputElement!: ElementRef<HTMLInputElement>;

  displayedColumns: string[] = ['name', 'age', 'enrolledBatches', 'actions'];

  public dataSource!: MatTableDataSource<Students>;

  public classesList!: Batch[];

  public studentList!: Students[];

  public loader: boolean = false;

  public statusControl: UntypedFormControl = new UntypedFormControl('');

  public permission?: Permission;

  public rewardPermission = RewardPermission;

  constructor(
    private readonly batchService: BatchService,
    private readonly snackBar: MatSnackBar,
    private readonly translate: TranslateService,
    private readonly dialog: MatDialog,
    private readonly commonService: CommonService,
  ) {
    super();
    this.setPageTitle();
  }

  ngOnInit(): void {
    this.getAdminPermission();
    this.getBatchList();
    this.postFilterData();
  }

  public setPageTitle(): void {
    let title = 'Students';
    this.commonService.updateHeader({ title: title });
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

  private getBatchList() {
    const onlyEnrolledBatches = true;
    this.dataSubs.push(
      this.batchService
        .getBatchesList(onlyEnrolledBatches)
        .subscribe((res: BatchListResponse) => {
          if (res?.success && res?.responseData) {
            this.classesList = res?.responseData;
          } else {
            this.batchList = [];

            // this.classesList = new MatTableDataSource<Batch>();
          }
        }),
    );
  }

  public applyFilter(event: Event) {
    const filterValue = (event.target as HTMLInputElement).value
      .trim()
      .toLowerCase();
    if (this.dataSource) {
      this.dataSource.filterPredicate = (data: Students, filter: string) => {
        const searchFields = [data?.displayName];
        return searchFields.some(
          (column) => column && column.toLowerCase().includes(filter),
        );
      };
      this.dataSource.filter = filterValue;
    }
  }

  public postFilterData() {
    this.loader = true;
    if (this.statusControl.value) {
      this.statusControl.value.forEach((element: Batch) => {
        if (element?.id) this.batchList.push(element?.id);
      });
    }

    this.dataSubs.push(
      this.batchService
        .getStudentsList(this.batchList)
        .subscribe((res: StudentsListResponse) => {
          if (res?.success && res?.responseData) {
            this.studentList = res?.responseData;
            this.dataSource = new MatTableDataSource<Students>(
              this.studentList,
            );
          } else {
            this.studentList = [];
          }
          this.loader = false;
          this.batchList = [];
          this.matSelect?.close();
        }),
    );
  }

  get disableSubmit() {
    return this.statusControl.value.length === 0;
  }

  public closeMatSelectOptions() {
    this.statusControl.setValue([]);
    this.matSelect.close();
    this.postFilterData();
  }

  public openStudentView(studentId: string): void {
    this.dialog.open(StudentViewDialogComponent, {
      width: '1000px',
      data: {
        studentId: studentId,
        context: Student.STUDENT_LIST,
      },
      disableClose: true,
      panelClass: [
        'custommodal',
        'tabsModal',
        'membersViewPopup',
        'studentViewTabsModal',
      ],
    });
  }

  public openRewardDialog(element: Students) {
    this.dialog
      .open(StudentRewardFormComponent, {
        width: '850px',
        panelClass: ['fullscreenpopup', 'addrewardpopup'],
        disableClose: true,
        data: {
          studentId: element.studentId,
          studentDisplayName: element.displayName,
        },
      })
      .afterClosed()
      .subscribe((data: boolean) => {
        if (data) {
          this.getBatchList();
          this.postFilterData();
          this.inputElement.nativeElement.value = '';
        }
      });
  }

  ngOnDestroy(): void {
    this.clearDataSubs();
  }
}
