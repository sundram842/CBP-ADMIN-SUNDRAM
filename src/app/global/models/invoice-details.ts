import { Injectable } from '@angular/core';
import { InvoiceSummary } from './invoice-summary';
import { BasicUserInfo } from 'src/app/user/models/eligible-user';
import { BasicUserInfoAdapter } from 'src/app/user/models/basic-info';
import { InvoiceItemAdapter, Items } from './invoice-item';
import { PaymentDetails, PaymentDetailsAdapter } from './payment-details';
import { PriceBreakUp, PriceBreakUpAdapter } from './price-breakup';

export class InvoiceDetails extends InvoiceSummary {
  items?: Items[];

  customer?: BasicUserInfo;

  owner?: BasicUserInfo;

  priceBreakUp?: PriceBreakUp;

  paymentDetails?: PaymentDetails;
}

@Injectable({
  providedIn: 'root',
})
export class InvoiceDetailsAdapter {
  adapt(data: any): InvoiceDetails {
    const invoiceDetails = new InvoiceDetails();
    try {
      invoiceDetails.orderId = data.id;
      invoiceDetails.paidOn = new Date(data.paidOn);
      invoiceDetails.paymentDetails = data.paymentDetails
        ? new PaymentDetailsAdapter().adapt(data.paymentDetails)
        : new PaymentDetails();
      invoiceDetails.items =
        data.items && data.items.length
          ? data.items.map((item: any) => new InvoiceItemAdapter().adapt(item))
          : [];
      invoiceDetails.customer = data.customer
        ? new BasicUserInfoAdapter().adapt(data.customer)
        : new BasicUserInfo();
      invoiceDetails.owner = data.owner
        ? new BasicUserInfoAdapter().adapt(data.owner)
        : new BasicUserInfo();
      invoiceDetails.priceBreakUp = data.priceBreakUp
        ? new PriceBreakUpAdapter().adapt(data.priceBreakUp)
        : new PriceBreakUp();
    } catch (e) {
      console.log(e);
    }
    return invoiceDetails;
  }
}
