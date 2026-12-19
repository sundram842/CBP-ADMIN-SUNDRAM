import {
  BatchDetailResponse,
  BatchService,
  VisibilityResponse,
} from '../../data-providers/batch.service';
import { BatchFrequencyEditComponent } from '../batch-frequency-edit/batch-frequency-edit.component';
import { MatDialog } from '@angular/material/dialog';
import { Batch, BatchStatus } from '../../models/batch.model';
import {
  BatchAction,
  BatchDetailContext,
  Status,
} from '../../models/batch-constant';
import { BatchDetailsEditComponent } from '../batch-details-edit/batch-details-edit.component';
import { InstructorComponent } from '../instructor/instructor.component';
import { EligibilityCriteriaEditComponent } from '../eligibility-criteria-edit/eligibility-criteria-edit.component';
import { CommonService } from 'src/app/shared/data-providers/common.service';
import { AddPlansComponent } from 'src/app/batch/components/add-plans/add-plans.component';
import { Plan } from '../../models/plan';
import { Subscription } from 'rxjs';
import { BasePriceEditComponent } from '../base-price-edit/base-price-edit.component';
import {
  Component,
  EventEmitter,
  Input,
  OnDestroy,
  Output,
} from '@angular/core';
import { SubscriptionBase } from 'src/app/global/utils/subscription-base';
import { MatSnackBar } from '@angular/material/snack-bar';
import { TranslateService } from '@ngx-translate/core';
import { Permission } from 'src/app/global/models/permission';
import { BatchPermission } from 'src/app/global/constants/permission-constant';
import { AuthenticationService } from 'src/app/core/services/authentication.service';
import { EmployeeRole } from 'src/app/employee/models/employee-constant';
@Component({
  selector: 'app-batch-view',
  templateUrl: './batch-view.component.html',
  styleUrls: ['./batch-view.component.scss'],
})
export class BatchViewComponent extends SubscriptionBase implements OnDestroy {
  public batchDetails?: Batch;

  public weekCount: number = 2;

  @Input() public batchId?: number;

  @Input() public permission!: Permission;

  @Output() public batchDetailsEvent = new EventEmitter<Batch>();

  @Output() dialogClosed: EventEmitter<void> = new EventEmitter<void>();

  public showError?: boolean;

  public errorMessage?: string;

  public loader: boolean = false;

  public batchPlansSub!: Subscription;

  public batchContextDetails: string = BatchDetailContext.BATCHDETAILS;

  public planStatus = Status;

  public locationId: number = 1;

  public visibilityId?: number;

  public loactionId: number = 1;

  public batchPermission = BatchPermission;

  public buttonStatus!: boolean;

  public batchAction = BatchAction;

  public currentDate = new Date();

  public userRole?: string;

  public employeeRole = EmployeeRole;

  // public instructors?: AvailableInstructors[];
  constructor(
    private readonly batchService: BatchService,
    private readonly dialog: MatDialog,
    private readonly commonService: CommonService,
    private readonly snackBar: MatSnackBar,
    private readonly translate: TranslateService,
    private authenticationService: AuthenticationService,
  ) {
    super();
    this.setPageTitle();
  }

  public setPageTitle(): void {
    let title = 'Classes';
    this.commonService.updateHeader({ title: title });
  }

  public ngOnInit(): void {
    //this.batchId=this.batchData.id;
    this.getUserDetails();
    if (this.batchId) {
      this.getBatchDetails(this.batchId);
      // this.getInstructors(this.batchId);
    }
    this.batchService.dialogClose.subscribe(() => {
      if (this.batchId) {
        this.getBatchDetails(this.batchId);
      }
    });
  }

  public getUserDetails() {
    this.authenticationService
      .getUserDetails()
      .then((res) => {
        if (res.success && res.user) {
          this.userRole = res?.user?.role;
        }
      })
      .catch(() => {});
  }

  public getBatchDetails(id: number) {
    this.loader = true;
    if (this.batchId) {
      this.dataSubs.push(
        this.batchService
          .getBatchDetails(this.batchId)
          .subscribe((res: BatchDetailResponse) => {
            if (res.success && res.responseData) {
              this.batchDetails = res.responseData;
              this.verifyBatchDetails();
              this.batchDetailsEvent.emit(this.batchDetails);
              this.getBatchPlans(id);
            } else {
              this.showError = true;
              this.errorMessage = res.message;
            }
            this.loader = false;
          }),
      );
    }
  }

  public patchVisibility() {
    if (this.batchId) {
      const visibilityStatus = !this.batchDetails?.visibility;
      this.dataSubs.push(
        this.batchService
          .updateVisibility(this.batchId, visibilityStatus)
          .subscribe({
            next: (response: VisibilityResponse) => {
              if (response.success) {
                this.visibilityId = response?.responseData;
                if (this.visibilityId) this.getBatchDetails(this.visibilityId);
              } else {
                this.errorMessage = response.message;
              }
            },
          }),
      );
    }
  }

  private getBatchPlans(id: number): void {
    this.dataSubs.push(
      this.batchService.getBatchPlans(id).subscribe((response) => {
        if (response.success && this.batchDetails?.plans) {
          this.showError = false;
          this.batchDetails.plans = response.plan;
        } else {
          this.showError = true;
          this.errorMessage = response.message;
        }
      }),
    );
  }

  checkNoPlansWithDefaultFalse(): boolean {
    return !this.batchDetails?.plans?.some((plan) => !plan.default);
  }

  public editFrequency(): void {
    const dialog = this.dialog.open(BatchFrequencyEditComponent, {
      width: '700px',
      panelClass: ['custommodal'],
      disableClose: true,
      data: this.batchDetails,
    });

    this.dataSubs.push(
      dialog.afterClosed().subscribe((result) => {
        if (result && this.batchId) {
          this.getBatchDetails(this.batchId);
        }
      }),
    );
  }

  public editDetails(): void {
    const dialogRef = this.dialog.open(BatchDetailsEditComponent, {
      width: '600px',
      panelClass: ['custommodal', 'editDetailsPopup'],
      disableClose: true,
      data: this.batchDetails,
    });

    this.dataSubs.push(
      dialogRef.afterClosed().subscribe((result: boolean) => {
        if (result && this.batchId) {
          this.getBatchDetails(this.batchId);
        }
      }),
    );
  }

  public changeInstructor(): void {
    const dialog = this.dialog.open(InstructorComponent, {
      width: '650px',
      panelClass: ['custommodal', 'changeInstructorPopup'],
      disableClose: true,
      data: {
        batchDetails: this.batchDetails,
      },
    });

    this.dataSubs.push(
      dialog.afterClosed().subscribe((result) => {
        if (result && this.batchId) {
          this.getBatchDetails(this.batchId);
        }
      }),
    );
  }

  public editEligibility(): void {
    const dialog = this.dialog.open(EligibilityCriteriaEditComponent, {
      width: '900px',
      panelClass: ['custommodal'],
      disableClose: true,
      data: this.batchDetails,
    });

    this.dataSubs.push(
      dialog.afterClosed().subscribe((result) => {
        if (result && this.batchId) {
          this.getBatchDetails(this.batchId);
        }
      }),
    );
  }

  public addPlans(): void {
    const dialog = this.dialog.open(AddPlansComponent, {
      width: '600px',
      panelClass: ['custommodal', 'addPlansPopup'],
      disableClose: true,
      data: {
        batchId: this.batchId,
        details: this.batchDetails,
      },
    });

    this.dataSubs.push(
      dialog.afterClosed().subscribe((result) => {
        if (result && this.batchId) {
          this.getBatchDetails(this.batchId);
        }
      }),
    );
  }

  public editBatchPlans(plan: Plan): void {
    const dialog = this.dialog.open(AddPlansComponent, {
      width: '600px',
      panelClass: ['custommodal'],
      disableClose: true,
      data: {
        batchId: this.batchId,
        details: this.batchDetails,
        plans: plan,
      },
    });

    this.dataSubs.push(
      dialog.afterClosed().subscribe((result) => {
        if (result && this.batchId) {
          this.getBatchDetails(this.batchId);
        }
      }),
    );
  }

  public editBaseFee() {
    const dialog = this.dialog.open(BasePriceEditComponent, {
      width: '600px',
      panelClass: ['custommodal'],
      disableClose: true,
      data: this.batchDetails,
    });

    this.dataSubs.push(
      dialog.afterClosed().subscribe((result) => {
        if (result && this.batchId) {
          this.getBatchDetails(this.batchId);
        }
      }),
    );
  }

  // public getInstructors(id: number) {
  //   this.loader = true;
  //   this.dataSubs.push(
  //     this.batchService.getInstructors(id).subscribe({
  //       next: (response) => {
  //         if (response.success && response.responseData) {
  //           this.instructors = response.responseData;
  //         } else {
  //           if (response?.message === EligibilityError?.BATCH_CLASS_NOT_FOUND) {
  //             this.NoClassesError = true;
  //           } else {
  //             this.snackBar.open(
  //               this.translate.instant('GLOBAL.ERROR'),
  //               this.translate.instant('GLOBAL.ok'),
  //               { duration: 5000 },
  //             );
  //           }
  //         }
  //         this.loader = false;
  //       },
  //     }),
  //   );
  // }

  ngOnDestroy(): void {
    this.clearDataSubs();
  }

  verifyBatchDetails() {
    if (
      (this.batchDetails?.to && this.batchDetails?.to < new Date()) ||
      this.batchDetails?.status === BatchStatus.COMPLETED ||
      this.batchDetails?.status === BatchStatus.CANCELLED
    ) {
      this.buttonStatus = false;
    } else {
      this.buttonStatus = true;
    }
  }
}
