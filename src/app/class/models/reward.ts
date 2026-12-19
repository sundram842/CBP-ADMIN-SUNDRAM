import { Injectable } from '@angular/core';
import { Adapter } from 'src/app/global/utils/adapter';

export class RewardDetails {
  noOfClasses!: number;

  feePerClass!: number;

  totalReward!: number;
}
@Injectable({
  providedIn: 'root',
})
export class RewardDetailAdapter implements Adapter<RewardDetails> {
  adapt(data: any): RewardDetails {
    const rewardDetail = new RewardDetails();
    try {
      rewardDetail.noOfClasses = data?.noOfClasses;
      rewardDetail.feePerClass = data?.feePerClass;
      rewardDetail.totalReward = data?.totalReward;
    } catch (e) {
      console.log(e);
    }
    return rewardDetail;
  }
}
