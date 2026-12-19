import { Injectable } from '@angular/core';
import { Adapter } from '../../global/utils/adapter';
import { Plan, PlanAdapter } from './plan';
import { User, UserAdapter } from './user';
import { RecurringPattern, RecurringPatternAdapter } from './recurringpattern';
import {
  EligibilityCriteria,
  EligibilityCriteriaAdapter,
} from './eligibility-criteria';
import { Location, LocationAdapter } from 'src/app/location/models/location';

export class Batch {
  id!: number;

  title?: string;

  description?: string;

  instructor?: User;

  batchFee?: number;

  feePerClass?: number;

  maxCapacity?: number;

  recurring?: boolean;

  startDate?: Date;

  endDate?: Date;

  recurringPattern?: RecurringPattern;

  plans?: Plan[] = [];

  eligibilityCriteria?: EligibilityCriteria[];

  location?: Location;

  status?: string;

  createdAt?: Date;

  updatedAt?: Date;

  createdBy?: User;

  updatedBy?: User;

  classesCount?: number;

  repeatOn?: number[];

  studentsCount?: number;

  waitList?: boolean;

  upComing?: boolean;

  onGoing?: boolean;

  batchCode?: string;

  termCode?: string;
}
@Injectable({
  providedIn: 'root',
})
export class BatchAdapter implements Adapter<Batch> {
  adapt(data: any): Batch {
    const batch = new Batch();
    try {
      batch.id = data.id ?? data.batchId;
      batch.title = data?.title;
      batch.description = data?.description;
      batch.batchCode = data?.batchCode;
      batch.description = data?.description;
      batch.instructor =
        data.instructor ?? data?.userDetails
          ? new UserAdapter().adapt(data.instructor)
          : new User();
      batch.batchFee = data?.batchFees;
      batch.feePerClass = data?.feePerClass;
      batch.maxCapacity = data?.maxCapacity;
      batch.recurring = data?.recurring;
      batch.startDate = data?.from ? new Date(data.from) : undefined;
      batch.endDate = data?.to ? new Date(data.to) : undefined;
      batch.recurringPattern = data?.recurringPattern
        ? new RecurringPatternAdapter().adapt(data.recurringPattern)
        : new RecurringPattern();
      batch.plans =
        data.plans && data.plans.length
          ? data.plans.map((plan: any) => new PlanAdapter().adapt(plan))
          : [];
      const eligibilityCriteria = data.eligibilityCriteria;
      if (eligibilityCriteria instanceof Array) {
        batch.eligibilityCriteria = eligibilityCriteria.map((e: any) =>
          new EligibilityCriteriaAdapter().adapt(e),
        );
      }
      batch.location = data?.location
        ? new LocationAdapter().adapt(data.location)
        : new Location();
      batch.status = data?.status;
      batch.createdAt = data?.createdAt;
      batch.updatedAt = data?.lastModifiedAt;
      batch.createdBy = data?.createdBy
        ? new UserAdapter().adapt(data.createdBy)
        : new User();
      batch.updatedBy = data?.lastModifiedBy
        ? new UserAdapter().adapt(data.lastModifiedBy)
        : new User();
      batch.classesCount = data?.classesCount;
      batch.repeatOn = data?.recurringPattern?.repeatOn;
      batch.studentsCount = data?.studentsCount;
      batch.waitList = data?.studentsCount >= data.maxCapacity;
      // batch.waitList = true;

      batch.upComing = new Date(data?.from) > new Date();
      batch.onGoing = new Date(data?.from) < new Date();
    } catch (e) {
      console.log(e);
      throw e;
    }
    return batch;
  }
}
