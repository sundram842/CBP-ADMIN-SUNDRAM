import {
  Component,
  EventEmitter,
  Input,
  OnDestroy,
  Output,
} from '@angular/core';
import { MatTableDataSource } from '@angular/material/table';
import { Batch, BatchStatus } from '../../models/batch.model';
import { TranslateService } from '@ngx-translate/core';
import {
  BatchListResponse,
  BatchListResponseByInstructorId,
  BatchService,
} from '../../data-providers/batch.service';
import { MatDialog } from '@angular/material/dialog';
import { BatchDetailsEditComponent } from '../batch-details-edit/batch-details-edit.component';
import { InstructorComponent } from '../instructor/instructor.component';
import { BatchRulesComponent } from '../batch-rules/batch-rules.component';
import { BatchFrequencyEditComponent } from '../batch-frequency-edit/batch-frequency-edit.component';
import { ActivatedRoute, Router } from '@angular/router';
import { SubscriptionBase } from '../../../global/utils/subscription-base';
import { SessionColumns } from '../../models/batch-constants';
import { BatchAction } from '../../models/batch-constant';

import { AuthenticationService } from 'src/app/core/services/authentication.service';
import { User } from 'src/app/user/models/eligible-user';
import { EmployeeRole } from 'src/app/employee/models/employee-constant';
import { SessionService } from 'src/app/global/services/session-service/session.service';
import { MatSnackBar } from '@angular/material/snack-bar';
@Component({
  selector: 'app-batch',
  templateUrl: './batch.component.html',
  styleUrls: ['./batch.component.scss'],
})
export class ClassesComponent extends SubscriptionBase implements OnDestroy {
  public dataSource?: MatTableDataSource<Batch>;

  public classesList!: MatTableDataSource<Batch>;

  @Input({ required: false }) public instructorId?: string;

  public loader: boolean = false;

  public recurring?: boolean;

  public batchAction = BatchAction;

  public displayedColumns: string[] = [
    'class',
    'batchCode',
    'termCode',
    'enrolledList',
    'session',
    'timing',
    'instructor',
    'status',
  ];

  public batchStatus = BatchStatus;

  @Output() public isContent = new EventEmitter<boolean>();

  @Output() public userDetails = new EventEmitter<User>();

  public termId?: number;

  public user?: User;

  constructor(
    private readonly translate: TranslateService,
    private readonly batchService: BatchService,
    private router: Router,
    public readonly dialog: MatDialog,
    private activatedRoute: ActivatedRoute,
    private authenticationService: AuthenticationService,
    private readonly sessionService: SessionService,
    private snackBar: MatSnackBar,
  ) {
    super();
  }

  public ngOnInit(): void {
    this.dataSubs.push(
      this.activatedRoute.params.subscribe((params) => {
        this.termId = params.termId ? parseInt(params.termId) : NaN;
      }),
    );
    if (this.instructorId) {
      this.displayedColumns = this.displayedColumns.filter(
        (column) => column !== SessionColumns.INSTRUCTOR,
      );
    }

    this.getUserDetails();
    //this.getClassesList();
    this.batchService.dialogClose.subscribe(() => {
      this.getUserDetails();
    });
  }

  getUserDetails() {
    this.authenticationService
      .getUserDetails()
      .then((res) => {
        if (res.success && res.user) {
          this.user = res.user;
          this.userDetails.emit(this.user);
          if (this.user.role === EmployeeRole.TENANT_INSTRUCTOR) {
            this.getClassesList(this.user?.id);
          } else {
            this.getClassesList();
          }
        }
      })
      .catch(() => {});
  }

  public getClassesList(id?: string): void {
    this.loader = true;
    if (this.termId) {
      this.dataSubs.push(
        this.batchService
          .getBatchesListByTermId(this.termId)
          .subscribe((res: BatchListResponse) => {
            if (res.success && res.responseData) {
              this.classesList = new MatTableDataSource<Batch>(
                res.responseData,
              );
            } else {
              this.classesList = new MatTableDataSource<Batch>();
            }
            if (this.classesList?.data?.length) {
              this.isContent.emit(true);
            } else {
              this.isContent.emit(false);
            }
            this.loader = false;
          }),
      );
    } else if (this.instructorId) {
      this.dataSubs.push(
        this.batchService
          .getBatchesListByInstructorId(this.instructorId)
          .subscribe((res: BatchListResponseByInstructorId) => {
            if (res?.success && res?.responseData) {
              this.classesList = new MatTableDataSource<Batch>(
                res.responseData.instructorAssignedBatches,
              );
            } else {
              this.classesList = new MatTableDataSource<Batch>();
            }
            if (this.classesList?.data?.length) {
              this.isContent.emit(true);
            } else {
              this.isContent.emit(false);
            }
            this.loader = false;
          }),
      );
    } else {
      const onlyEnrolledBatches = false;
      this.dataSubs.push(
        this.batchService
          .getBatchesList(onlyEnrolledBatches, id)
          .subscribe((res: BatchListResponse) => {
            if (res.success && res.responseData) {
              this.classesList = new MatTableDataSource<Batch>(
                res.responseData,
              );
            } else {
              this.classesList = new MatTableDataSource<Batch>();
            }
            if (this.classesList?.data?.length) {
              this.isContent.emit(true);
            } else {
              this.isContent.emit(false);
            }
            this.loader = false;
          }),
      );
    }
  }

  public applyFilter(event: Event) {
    const filterValue = (event.target as HTMLInputElement).value
      .trim()
      .toLowerCase();
    if (this.classesList) {
      this.classesList.filterPredicate = (data: Batch, filter: string) => {
        const searchFields = [
          data.title,
          data.batchCode,
          data.status,
          data.term?.code,
          data.instructor?.displayName,
        ];
        return searchFields.some(
          (column) => column && column.toLowerCase().includes(filter),
        );
      };
      this.classesList.filter = filterValue;
    }
  }

  public editDetails(element: Batch): void {
    this.dialog.open(BatchDetailsEditComponent, {
      width: '600px',
      panelClass: ['custommodal'],
      disableClose: true,
      data: element,
    });
  }

  public changeInstructor(element: Batch): void {
    this.dialog.open(InstructorComponent, {
      width: '600px',
      panelClass: ['custommodal'],
      disableClose: true,
      data: element,
    });
  }

  public editRules(element: Batch): void {
    this.dialog.open(BatchRulesComponent, {
      width: '600px',
      panelClass: ['custommodal'],
      disableClose: true,
      data: element,
    });
  }

  public editFrequency(element: Batch): void {
    this.dialog.open(BatchFrequencyEditComponent, {
      width: '700px',
      panelClass: ['custommodal'],
      disableClose: true,
      data: element,
    });
  }

  public openClassView(row: Batch): void {
    if (row?.location?.id === this.sessionService.getLocationId())
      this.router.navigate(['batches', row.id]);
    else {
      this.snackBar.open(
        this.translate.instant('BATCHES.LOCATION_ERROR', {
          locationName: `"${row?.location?.displayName}"`,
        }),
        this.translate.instant('OK'),
        {
          duration: 5000,
        },
      );
    }

    // this.dialog.open(BatchViewDialogComponent,{
    //   width:'1200px',
    //   panelClass: ['custommodal','tabsModal'],
    //   disableClose:true,
    //   data:row
    // })
  }

  ngOnDestroy(): void {
    this.clearDataSubs();
  }
}
