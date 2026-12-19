import { Injectable } from '@angular/core';
import { Discounts, DiscountsAdapter } from './discounts';
import { Tax, TaxAdapter } from './tax';
import { Adapter } from '../utils/adapter';

export class PriceBreakUp {
  subTotal?: number;

  discountAmount?: number;

  registrationFee?: number;

  taxAmount?: number;

  discounts?: Discounts[];

  tax?: Tax;

  totalPrice?: number;
}

@Injectable({
  providedIn: 'root',
})
export class PriceBreakUpAdapter implements Adapter<PriceBreakUp> {
  adapt(data: any): PriceBreakUp {
    const priceBreakUp = new PriceBreakUp();
    try {
      priceBreakUp.subTotal = data?.subTotal;
      priceBreakUp.discountAmount = data?.discountAmount;
      priceBreakUp.registrationFee = data?.registrationFee;
      priceBreakUp.taxAmount = data?.taxAmount;
      priceBreakUp.discounts =
        data?.discounts && data?.discounts?.length
          ? data.discounts.map((item: any) =>
              new DiscountsAdapter().adapt(item),
            )
          : [];
      priceBreakUp.tax = data.tax
        ? new TaxAdapter().adapt(data.tax)
        : new Tax();
      priceBreakUp.totalPrice = data?.totalPrice;
    } catch (e) {
      console.log(e);
    }
    return priceBreakUp;
  }
}
