import { Injectable } from '@angular/core';
import { Adapter } from '../utils/adapter';
import { BasicUserInfo } from 'src/app/user/models/eligible-user';
import { BasicUserInfoAdapter } from 'src/app/user/models/basic-info';
import { InvoiceItemAdapter, Items } from './invoice-item';
import { PriceBreakUp, PriceBreakUpAdapter } from './price-breakup';

export class InvoiceSummary {
  orderId!: string;

  status?: string;

  orderReference!: string;

  // paymentDetails?: PaymentDetails;
  paidOn?: Date;

  ///totalPrice?: number;
  for?: BasicUserInfo;

  items?: Items[];

  priceBreakUp?: PriceBreakUp;

  owner?: BasicUserInfo;
}

@Injectable({
  providedIn: 'root',
})
export class InvoiceSummaryAdapter implements Adapter<InvoiceSummary> {
  adapt(data: any): InvoiceSummary {
    const invoiceSummary = new InvoiceSummary();
    try {
      invoiceSummary.orderId = data?.id;
      invoiceSummary.status = data?.status;
      invoiceSummary.paidOn = new Date(data?.paidOn);
      invoiceSummary.orderReference = data.orderReference;
      //invoiceSummary.totalPrice = data?.totalPrice;
      invoiceSummary.for = data.customer
        ? new BasicUserInfoAdapter().adapt(data?.customer)
        : new BasicUserInfo();
      // invoiceSummary.paymentDetails = data?.paymentDetails
      //   ? new PaymentDetailsAdapter().adapt(data?.paymentDetails)
      //   : new PaymentDetails();
      invoiceSummary.items =
        data.items && data?.items?.length
          ? data?.items.map((item: any) => new InvoiceItemAdapter().adapt(item))
          : [];
      invoiceSummary.priceBreakUp = data?.priceBreakUp
        ? new PriceBreakUpAdapter().adapt(data?.priceBreakUp)
        : new PriceBreakUp();
      invoiceSummary.owner = data?.owner
        ? new BasicUserInfoAdapter().adapt(data?.owner)
        : new BasicUserInfo();
    } catch (e) {
      console.log(e);
    }
    return invoiceSummary;
  }
}
