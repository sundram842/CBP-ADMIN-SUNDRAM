import { Injectable } from '@angular/core';
import { Adapter } from '../../global/utils/adapter';
import { ApplicableBatch, ApplicableBatchAdapter } from './applicable-batch';

export class Plan {
  id?: string;

  title?: string;

  default?: boolean;

  applicableBatches?: ApplicableBatch[];

  applicableBatchIds?: number[];

  discountType?: string;

  discountValue?: number;

  basePrice?: number;

  finalPrice?: number;

  classStartDate?: Date;

  classEndDate?: Date;

  status?: string;
}
@Injectable({
  providedIn: 'root',
})
export class PlanAdapter implements Adapter<Plan> {
  adapt(data: any): Plan {
    const plan = new Plan();
    try {
      plan.id = data?.planId;
      plan.title = data?.title;
      plan.default = data?.default;
      const applicableBatches = data?.applicableBatches;
      if (applicableBatches instanceof Array) {
        plan.applicableBatches = applicableBatches.map((e: any) =>
          new ApplicableBatchAdapter().adapt(e),
        );
      }
      plan.applicableBatchIds =
        data.applicableBatchIds && data.applicableBatchIds.length
          ? data.applicableBatchIds
          : plan.applicableBatches && plan.applicableBatches.length
            ? plan.applicableBatches.map((batch) => batch.batchId)
            : [];
      plan.discountType = data.discountType;
      plan.discountValue = data.discountValue;
      plan.basePrice = data.basePrice;
      plan.finalPrice = data.finalPrice;
      plan.classStartDate = data.classStartDate;
      plan.classEndDate = data.classEndDate;
      plan.status = data.status;
    } catch (e) {
      console.log(e);
      throw e;
    }
    return plan;
  }
}
