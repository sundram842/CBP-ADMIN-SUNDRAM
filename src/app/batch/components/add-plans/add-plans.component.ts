import { Component, Inject, OnDestroy } from '@angular/core';
import {
  UntypedFormControl,
  UntypedFormGroup,
  Validators,
} from '@angular/forms';
import { AddPlans, DiscountMode } from '../../models/batch-constant';
import { TermInput } from '../../../term/models/term-constants';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { Batch } from '../../models/batch.model';
import { Plan } from '../../models/plan';
import { AddNewPlans, BatchService } from '../../data-providers/batch.service';
import { MatSnackBar } from '@angular/material/snack-bar';
import { TranslateService } from '@ngx-translate/core';
import { onlyWhitespaceValidator } from '../../../global/components/custom-validation/no-white-space-validator';
import { AddPlansError, PlanBind } from '../../models/plans';
import { Subscription } from 'rxjs';
import { SubscriptionBase } from '../../../global/utils/subscription-base';
import { Router } from '@angular/router';

@Component({
  selector: 'app-add-plans',
  templateUrl: './add-plans.component.html',
  styleUrls: ['./add-plans.component.scss'],
})
export class AddPlansComponent extends SubscriptionBase implements OnDestroy {
  public addPlansForm: UntypedFormGroup = new UntypedFormGroup({});

  public classValue?: number;

  public plans?: Plan;

  public batchesList?: Batch[];

  public loader?: boolean;

  public errorMessage?: string;

  public locationId: number = 1;

  public batchesListSub!: Subscription;

  public applicapableBatchesList?: Batch[];

  // public applicableBatchIds?:number[];
  public discountModeData: TermInput[] = [
    { id: 1, name: DiscountMode.PERCENTAGE },
    { id: 2, name: DiscountMode.FLAT },
  ];

  constructor(
    private readonly batchService: BatchService,
    @Inject(MAT_DIALOG_DATA) public readonly batchDetails: AddPlans,
    private snackBar: MatSnackBar,
    private translate: TranslateService,
    private matDialogClose: MatDialogRef<AddPlansComponent>,
    private readonly router: Router,
  ) {
    super();
  }

  ngOnInit(): void {
    this.prepareForm();
    // this.getBatchesList();
    // if(this.batchDetails?.plans?.applicableBatchIds)
    // {
    //     this.applicableBatchIds=this.batchDetails.plans.applicableBatchIds;
    // }

    this.applicapableBatches();
  }

  private prepareForm() {
    this.addPlansForm = new UntypedFormGroup({
      title: new UntypedFormControl(this.batchDetails?.plans?.title ?? '', [
        Validators.required,
        onlyWhitespaceValidator,
      ]),
      discountType: new UntypedFormControl(
        this.batchDetails?.plans?.discountType ?? '',
        [Validators.required],
      ),
      applicableBatches: new UntypedFormControl(this.getApplicapableBatches(), [
        Validators.required,
      ]),
      discountValue: new UntypedFormControl(
        this.batchDetails?.plans?.discountValue ?? '',
        [Validators.required, Validators.min(1)],
      ),
    });
  }

  public getApplicapableBatches(): Batch[] {
    if (this.batchDetails?.plans?.applicableBatches) {
      const applicableBatches = this.applicapableBatchesList?.filter((batch1) =>
        this.batchDetails?.plans?.applicableBatches?.some(
          (batch2) => batch2.batchId === batch1.id,
        ),
      );
      return applicableBatches?.length ? applicableBatches : [];
    } else {
      return [];
    }
  }

  // public getBatchesList(): void {
  //   this.loader = true;
  //   this.batchesListSub = this.batchService.getBatchesList(this.locationId).subscribe(
  //     (res: BatchListResponse) => {
  //       if (res.success && res.responseData) {
  //         this.batchesList = res.responseData.filter(data => data.id !== this.batchDetails.details?.id)
  //       } else {
  //         this.errorMessage = res.message
  //       }
  //       this.loader = false;
  //     }
  //   );
  // }

  public addPlans(): void {
    this.loader = true;
    const PostBody: Plan = PlanBind.BindForm(this.addPlansForm.value);
    const batchId = this.batchDetails.batchId ?? 0;
    const planId = this.batchDetails.plans?.id ?? '';
    if (this.batchDetails.plans) {
      this.dataSubs.push(
        this.batchService.updatePlans(PostBody, planId, batchId).subscribe({
          next: (res) => {
            if (res.success) {
              this.matDialogClose.close(true);
              this.snackBar.open(
                this.translate.instant('BATCHES.UPDATE_PLAN'),
                this.translate.instant('OK'),
                {
                  duration: 5000,
                },
              );
            } else {
              this.errorMessage = res.message;
              switch (this.errorMessage) {
                case AddPlansError.CROSSSED_END_DATE:
                case AddPlansError.DATE_CONFLICT:
                case AddPlansError.PLAN_ALREADY_EXIST_CONFLICT:
                case AddPlansError.LOCATION_CONFLICT:
                  this.openSnackBar(this.errorMessage);
                  break;
                default:
                  this.snackBar.open(
                    this.translate.instant('GLOBAL.SOMETHING_WENT_WRONG'),
                    this.translate.instant('OK'),
                    {
                      duration: 5000,
                    },
                  );
                  break;
              }
            }
            this.loader = false;
          },
          error: (e) => {
            console.log(e);
          },
        }),
      );
    } else {
      this.dataSubs.push(
        this.batchService.postAddPlans(batchId, PostBody).subscribe({
          next: (res: AddNewPlans) => {
            if (res.success) {
              this.matDialogClose.close(true);
              this.snackBar.open(
                this.translate.instant('BATCHES.PLANSADDED'),
                this.translate.instant('OK'),
                {
                  duration: 5000,
                },
              );
            } else {
              this.errorMessage = res.message;
              switch (this.errorMessage) {
                case AddPlansError.CROSSSED_END_DATE:
                case AddPlansError.DATE_CONFLICT:
                case AddPlansError.PLAN_ALREADY_EXIST_CONFLICT:
                case AddPlansError.LOCATION_CONFLICT:
                  this.openSnackBar(this.errorMessage);
                  break;
                default:
                  this.snackBar.open(
                    this.translate.instant('GLOBAL.SOMETHING_WENT_WRONG'),
                    this.translate.instant('OK'),
                    {
                      duration: 5000,
                    },
                  );
                  break;
              }
            }
            this.loader = false;
          },
          error: (e) => {
            console.log(e);
          },
        }),
      );
    }
  }

  private openSnackBar(message: string) {
    this.snackBar.open(
      this.translate.instant(`BATCHES.ADDPLANS_ERRORS.${message}`),
      this.translate.instant('OK'),
      {
        duration: 5000,
      },
    );
  }

  public applicapableBatches() {
    if (this.batchDetails.details?.id && this.batchDetails.details?.term?.id) {
      this.loader = true;
      this.dataSubs.push(
        this.batchService
          .getApplicapableBatches(
            this.batchDetails.details?.id,
            this.batchDetails.details?.term?.id,
          )
          .subscribe({
            next: (res) => {
              if (res.success && res.responseData) {
                this.applicapableBatchesList = res.responseData;
                this.prepareForm();
              } else {
                if (res.message) {
                  this.openSnackBar(res?.message);
                }
                this.matDialogClose.close();
              }
              this.loader = false;
            },
          }),
      );
    }
  }

  public get updateEnable() {
    if (this.addPlansForm.valid && this.addPlansForm.dirty) {
      return true;
    } else {
      return false;
    }
  }

  ngOnDestroy(): void {
    this.clearDataSubs();
  }
}
