import { Batch } from './batch';
export enum AddPlansError {
  CROSSSED_END_DATE = 'error_batch_crossed_endDate',
  LOCATION_CONFLICT = 'error_location_conflict_for_applicable_batch_ids',
  DATE_CONFLICT = 'error_applicable_batch_ids_date_conflict',
  PLAN_ALREADY_EXIST_CONFLICT = 'error_already_same_plan_existed_for_this_batch',
}

export class PlanBind {
  title?: string;

  default?: boolean;

  discountType!: string;

  discountValue!: number;

  applicableBatchIds!: number[];

  static BindForm(planObj: any): PlanBind {
    const planBind = new PlanBind();
    planBind.title = planObj.title;
    const pricePlans: number[] = [];
    planObj.applicableBatches.forEach((value: Batch) => {
      pricePlans.push(value?.id);
    });
    planBind.applicableBatchIds = pricePlans;
    planBind.default = planObj.default;
    planBind.discountType = planObj.discountType;
    planBind.discountValue = planObj.discountValue;
    return planBind;
  }
}
