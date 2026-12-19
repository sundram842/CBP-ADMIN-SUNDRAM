import { Injectable } from '@angular/core';
import { Adapter } from 'src/app/global/utils/adapter';

export class RewardTransaction {
  id!: number;

  userId!: string;

  credits!: number;

  value!: number;

  postTransactionUnits!: number;

  transactionType!: string;

  activity!: string;

  status!: string;

  notes?: string;

  createdAt!: Date;
}

@Injectable({
  providedIn: 'root',
})
export class RewardTransactionAdapter implements Adapter<RewardTransaction> {
  adapt(data: any): RewardTransaction {
    const rewardTransaction = new RewardTransaction();
    try {
      rewardTransaction.id = data?.id;
      rewardTransaction.userId = data?.userId;
      rewardTransaction.credits = data?.credits;
      rewardTransaction.value = data?.value;
      rewardTransaction.postTransactionUnits = data?.postTransactionUnits;
      rewardTransaction.transactionType = data?.transactionType;
      rewardTransaction.activity = data?.activity;
      rewardTransaction.status = data?.status;
      rewardTransaction.notes = data?.notes;
      rewardTransaction.createdAt = data?.createdAt;
    } catch (e) {
      console.log(e);
    }
    return rewardTransaction;
  }
}
