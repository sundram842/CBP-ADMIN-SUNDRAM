import { Injectable } from '@angular/core';
import { Adapter } from 'src/app/global/utils/adapter';

export class EmailJobDetail {
  emailStatus!: string;

  studentName!: string;
}

export class RefundJobDetail {
  refundStatus!: string;

  studentName!: string;
}
export class CancelClassDetails {
  id!: number;

  batchId!: number;

  title!: string;

  from!: Date;

  to!: Date;

  status!: string;

  cancelledReason?: string;

  cancelledBy?: any;

  cancelledReasonId?: any;

  cancelledAt?: string;

  trialClassStudents?: number;

  totalExpectedStudents?: number;

  bulkRefundJobDetails?: EmailJobDetail[];

  bulkEmailJobDetails?: RefundJobDetail[];

  totalRefundStudents!: number;

  successfullyRefundedStudents!: number;

  totalEmailStudents!: number;

  successfullyEmailStudents!: number;
}

@Injectable({
  providedIn: 'root',
})
export class NotificationDataAdapter implements Adapter<CancelClassDetails> {
  adapt(data: any): CancelClassDetails {
    let adaptedData = new CancelClassDetails();
    try {
      adaptedData.id = data?.id;
      adaptedData.batchId = data?.batchId;
      adaptedData.title = data?.title;
      adaptedData.from = new Date(data?.from);
      adaptedData.to = new Date(data?.to);
      adaptedData.status = data?.status;
      adaptedData.cancelledReason = data?.cancelledReason;
      adaptedData.cancelledBy = data?.cancelledBy;
      adaptedData.cancelledReasonId = data?.cancelledReasonId;
      adaptedData.cancelledAt = data?.cancelledAt;
      adaptedData.trialClassStudents = data?.trialClassStudents;
      adaptedData.totalExpectedStudents = data?.totalExpectedStudents;
      adaptedData.bulkRefundJobDetails = data?.bulkRefundJobDetails.map(
        (job: any) => ({
          refundStatus: job.refundStatus,
          studentName: job.studentName,
        }),
      );
      adaptedData.bulkEmailJobDetails = data?.bulkEmailJobDetails.map(
        (job: any) => ({
          emailStatus: job.emailStatus,
          studentName: job.studentName,
        }),
      );
      adaptedData.totalRefundStudents = data?.totalRefundStudents;
      adaptedData.successfullyRefundedStudents =
        data?.successfullyRefundedStudents;
      adaptedData.totalEmailStudents = data?.totalEmailStudents;
      adaptedData.successfullyEmailStudents = data?.successfullyEmaStudents;
    } catch (e) {
      console.log(e);
    }
    return adaptedData;
  }
}
