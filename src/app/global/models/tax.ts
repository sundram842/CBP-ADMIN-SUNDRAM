import { Injectable } from '@angular/core';
import { Adapter } from '../utils/adapter';

export class Tax {
  title?: string;

  rateType?: string;

  rate?: number;
}

@Injectable({
  providedIn: 'root',
})
export class TaxAdapter implements Adapter<Tax> {
  adapt(data: any): Tax {
    const tax = new Tax();
    try {
      data.title = tax.title;
      data.rateType = tax.rateType;
      data.rate = tax.rate;
    } catch (e) {
      console.log(e);
    }
    return tax;
  }
}
