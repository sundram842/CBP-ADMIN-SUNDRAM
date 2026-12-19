import { Injectable } from '@angular/core';
import { Adapter } from '../utils/adapter';

export class Discounts {
  discountSource?: string;

  disount?: number;

  discountLevel?: string;
}

@Injectable({
  providedIn: 'root',
})
export class DiscountsAdapter implements Adapter<Discounts> {
  adapt(data: any): Discounts {
    const discount = new Discounts();
    try {
      discount.discountSource = data.discountSource;
      discount.disount = data.discount;
      discount.discountLevel = data.discountLevel;
    } catch (e) {
      console.log(e);
    }
    return discount;
  }
}
