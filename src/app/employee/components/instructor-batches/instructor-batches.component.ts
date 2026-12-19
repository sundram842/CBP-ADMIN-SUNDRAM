import { Component, Inject } from '@angular/core';
import {
  MAT_DIALOG_DATA,
  MatDialog,
  MatDialogRef,
} from '@angular/material/dialog';
import { EmployeeActiveconfirmationComponent } from '../employee-activeconfirmation/employee-activeconfirmation.component';
import {
  BatchInstructorResponse,
  EmployeeService,
  StatusResponse,
} from '../../services/employee.service';
import { MatTableDataSource } from '@angular/material/table';
import { Batch } from 'src/app/batch/models/batch.model';
import { InstructorComponent } from 'src/app/batch/components/instructor/instructor.component';
import { SubscriptionBase } from 'src/app/global/utils/subscription-base';
import { Subscription } from 'rxjs';
import { TranslateService } from '@ngx-translate/core';
import { MatSnackBar } from '@angular/material/snack-bar';
import { Status } from '../../models/employee-constant';
import { BatchAction } from 'src/app/batch/models/batch-constant';

export interface EmployeeData {
  id: string;
  employeeStatus: string;
  employeeDisplayName: string;
  employeeId: string;
}

@Component({
  selector: 'app-instructor-batches',
  templateUrl: './instructor-batches.component.html',
  styleUrls: ['./instructor-batches.component.scss'],
})
export class InstructorBatchesComponent extends SubscriptionBase {
  public dataSource!: MatTableDataSource<Batch>;

  public loader!: boolean;

  public enableDeactivate: boolean = false;

  private employeeStatusSub!: Subscription;

  public conlictBatchesList: Batch[] = [];

  public BatchCancel = BatchAction;

  public displayedColumns: string[] = [
    'class',
    'batchCode',
    'termCode',
    'enrolledList',
    'classStart',
    'instructor',
    'status',
    'actions',
  ];

  constructor(
    private dialogRef: MatDialogRef<EmployeeActiveconfirmationComponent>,
    @Inject(MAT_DIALOG_DATA) public employeeData: EmployeeData,
    private readonly employeeService: EmployeeService,
    private readonly dialog: MatDialog,
    private readonly translateService: TranslateService,
    private readonly snackBar: MatSnackBar,
  ) {
    super();
  }

  ngOnInit(): void {
    if (this.employeeData.id) {
      this.getInstructorBatches(this.employeeData.id);
    }
  }

  private getInstructorBatches(employeeId: string) {
    this.loader = true;

    this.employeeService
      .getInstructorBatches(employeeId)
      .subscribe((response: BatchInstructorResponse) => {
        if (response?.success && response?.details) {
          this.enableDeactivate = false;
          this.conlictBatchesList = response?.details;
          this.dataSource = new MatTableDataSource<Batch>(response?.details);
        } else {
          this.loader = false;
          this.enableDeactivate = true;
          this.conlictBatchesList = [];
        }
        this.loader = false;
      });
  }

  public closeDialog() {
    this.dialogRef.close(true);
  }

  public deactivateEmployee() {
    this.loader = true;
    this.employeeStatusSub = this.employeeService
      .changeStatus(this.employeeData.id, this.employeeData.employeeStatus)
      .subscribe({
        next: (res: StatusResponse) => {
          if (res?.success) {
            this.dialogRef.close(true);
            this.snackBar.open(
              this.translateService.instant('EMPLOYEE.STATUS_UPDATE', {
                status: Status.DEACTIVATED,
              }),
              this.translateService.instant('GLOBAL.ok'),
              { duration: 5000 },
            );
          } else {
            this.snackBar.open(
              this.translateService.instant('GLOBAL.ERROR'),
              this.translateService.instant('GLOBAL.ok'),
              { duration: 5000 },
            );
          }
          this.loader = false;
        },
        error: (e) => {
          console.log(e);
          throw e;
        },
      });
  }

  public changeInstructor(batchDetails: Batch): void {
    const dialog = this.dialog.open(InstructorComponent, {
      width: '650px',
      panelClass: ['custommodal', 'changeInstructorPopup'],
      disableClose: true,
      data: {
        batchDetails: batchDetails,
      },
    });

    this.dataSubs.push(
      dialog.afterClosed().subscribe((result) => {
        if (result && this.employeeData.id) {
          this.getInstructorBatches(this.employeeData.id);
        }
      }),
    );
  }

  ngOnDestroy() {
    if (this.employeeStatusSub) {
      this.employeeStatusSub.unsubscribe();
    }
  }
}
