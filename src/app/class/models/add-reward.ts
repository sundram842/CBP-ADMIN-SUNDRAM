import { RefundType } from 'src/app/batch/models/batch-constants';

export class AddReward {
  rewardReasonId?: number;

  rewardReason?: string;

  totalRewards!: number;

  batchId!: number;

  classIds!: number[];

  static BindForm(
    planObj: any,
    totalReward: number,
    batchId: number,
  ): AddReward {
    const planBind = new AddReward();
    planBind.totalRewards = totalReward;
    planBind.classIds = planObj?.selectedClassIds;
    planBind.batchId = batchId;
    if (
      planObj.rewardReasonId &&
      planObj.rewardReasonId !== RefundType.FORM_OTHERS
    ) {
      planBind.rewardReasonId = planObj?.rewardReasonId;
    } else {
      planBind.rewardReason = planObj?.reason;
    }

    return planBind;
  }
}
