import { Injectable } from '@angular/core';
import { InvoiceItemAdapter, Items } from 'src/app/global/models/invoice-item';
import { InvoiceSummary } from 'src/app/global/models/invoice-summary';
import {
  PaymentDetails,
  PaymentDetailsAdapter,
} from 'src/app/global/models/payment-details';
import {
  PriceBreakUp,
  PriceBreakUpAdapter,
} from 'src/app/global/models/price-breakup';
import { BasicUserInfoAdapter } from 'src/app/user/models/basic-info';
import { BasicUserInfo } from 'src/app/user/models/eligible-user';

export class InvoiceDetails extends InvoiceSummary {
  items?: Items[];

  customer?: BasicUserInfo;

  rewardPoints?: number;

  rewardsValue?: number;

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
      invoiceDetails.orderId = data?.id;
      invoiceDetails.rewardPoints = data?.rewardPoints;
      invoiceDetails.rewardsValue = data?.rewardsValue;
      invoiceDetails.orderReference = data?.orderReference;
      invoiceDetails.paidOn = new Date(data?.paidOn);
      invoiceDetails.paymentDetails = data?.paymentDetails
        ? new PaymentDetailsAdapter().adapt(data?.paymentDetails)
        : new PaymentDetails();
      invoiceDetails.items =
        data?.items && data?.items?.length
          ? data.items.map((invoiceData: any) =>
              new InvoiceItemAdapter().adapt(invoiceData),
            )
          : [];
      invoiceDetails.customer = data.customer
        ? new BasicUserInfoAdapter().adapt(data?.customer)
        : new BasicUserInfo();
      invoiceDetails.owner = data.owner
        ? new BasicUserInfoAdapter().adapt(data?.owner)
        : new BasicUserInfo();
      invoiceDetails.priceBreakUp = data.priceBreakUp
        ? new PriceBreakUpAdapter().adapt(data?.priceBreakUp)
        : new PriceBreakUp();
    } catch (e) {
      console.log(e);
    }
    return invoiceDetails;
  }
}
