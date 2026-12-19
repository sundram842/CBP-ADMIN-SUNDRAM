import { Injectable } from '@angular/core';
import { Adapter } from '../utils/adapter';

export class PaymentDetails {
  status?: string;
}
@Injectable({
  providedIn: 'root',
})
export class PaymentDetailsAdapter implements Adapter<PaymentDetails> {
  adapt(data: any): any {
    const paymentDetails = new PaymentDetails();
    try {
      paymentDetails.status = data?.status;
    } catch (e) {
      console.log(e);
    }
    return paymentDetails;
  }
}
