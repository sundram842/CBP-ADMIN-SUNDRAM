import { Component, Input, OnDestroy, SimpleChanges } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { Batch, Instructors } from '../../models/batch.model';
import { BatchDetailContext, DiscountMode } from '../../models/batch-constant';
import { SessionService } from 'src/app/global/services/session-service/session.service';
import { BatchService } from '../../data-providers/batch.service';
import { SubscriptionBase } from 'src/app/global/utils/subscription-base';
import { convert12HourTo24Hour } from '../../models/12HourTo24HourFormat';

@Component({
  selector: 'app-batch-summary',
  templateUrl: './batch-summary.component.html',
  styleUrls: ['./batch-summary.component.scss'],
})
export class BatchSummaryComponent
  extends SubscriptionBase
  implements OnDestroy
{
  public fromDate?: string;

  @Input() endDate?: Date;

  public discountMode = DiscountMode;

  @Input({ required: true }) summaryData?: Batch;

  @Input({ required: false }) instructor?: Instructors;

  @Input({ required: false }) classesCount?: number;

  @Input({ required: false }) selectedDay?: number[];

  public location?: string | null | undefined;

  public locationId?: number | null | undefined;

  public fullAddress?: string;

  public loader?: boolean;

  public startTime?: string;

  public endTime?: string;

  public batchContextDetails: string = BatchDetailContext.BATCHDETAILS;

  @Input({ required: true }) enableWeekRecurrence?: boolean;

  constructor(
    private readonly translate: TranslateService,
    private sessionService: SessionService,
    private batchService: BatchService,
  ) {
    super();
  }

  batchTotalFee(feePerClass: number, totalClassesCount: number) {
    if (feePerClass && totalClassesCount) {
      return feePerClass * totalClassesCount;
    }
    return 0;
  }

  ngOnInit() {
    this.location = this.sessionService.getLocationDisplayName();
    this.locationId = this.sessionService.getLocationId();
    this.getLocationDetail();
  }

  private getLocationDetail() {
    this.loader = true;
    if (this.locationId) {
      this.dataSubs.push(
        this.batchService
          .getLocationDetail(String(this.locationId))
          .subscribe((res) => {
            if (res.success) {
              this.fullAddress = res.responseData?.locationFullName;
            }
            this.loader = false;
          }),
      );
    }
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes.summaryData) {
      const currSummaryData = changes.summaryData.currentValue;

      if (currSummaryData?.startTime || currSummaryData?.endTime) {
        this.startTime = convert12HourTo24Hour(currSummaryData?.startTime);
        this.endTime = convert12HourTo24Hour(currSummaryData?.endTime);
      }
    }
  }

  public discounts(i: number) {
    const batchFee = this.summaryData?.feePerSession
      ? parseInt(this.summaryData?.feePerSession)
      : 0;
    const feeMode = this.summaryData?.discounts?.[i].discountMode;
    const feeValue = this.summaryData?.discounts?.[i].discountValue;
    if (batchFee && feeValue && feeMode === DiscountMode.FLAT) {
      return batchFee - feeValue;
    } else if (batchFee && feeValue && feeMode === DiscountMode.PERCENTAGE) {
      return batchFee - (batchFee * feeValue) / 100;
    } else {
      return;
    }
  }

  ngOnDestroy(): void {
    this.clearDataSubs();
  }
}
