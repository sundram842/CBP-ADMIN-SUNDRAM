import { Injectable } from '@angular/core';
import { Adapter } from '../../global/utils/adapter';
import { Eligibility } from './batch-constants';
export class EligibilityCriteria {
  key!: Eligibility;

  compareOperator!: string;

  value!: string;
}
@Injectable({
  providedIn: 'root',
})
export class EligibilityCriteriaAdapter
  implements Adapter<EligibilityCriteria>
{
  adapt(data: any): EligibilityCriteria {
    const eligibilityCriteria = new EligibilityCriteria();
    try {
      eligibilityCriteria.key = data.key;
      eligibilityCriteria.compareOperator = data.compareOperator;
      eligibilityCriteria.value = data.value;
    } catch (e) {
      console.log(e);
      throw e;
    }
    return eligibilityCriteria;
  }
}

export class AgeGroup {
  key?: string;

  value?: string;
}
@Injectable({
  providedIn: 'root',
})
export class AgeGroupAdapter implements Adapter<AgeGroup> {
  adapt(data: any): AgeGroup {
    const ageGroup = new AgeGroup();
    ageGroup.key = String(data.key);
    ageGroup.value = data.value;
    return ageGroup;
  }
}
