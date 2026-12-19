import { Adapter } from 'src/app/global/utils/adapter';
import { Batch } from './batch.model';
import { Plan } from './plan';
import { Injectable } from '@angular/core';
import { EligibilityCriteria } from './eligibility-criteria';
import { Term } from 'src/app/term/models/term.model';
import { RefundType } from './batch-constants';
import { Session } from 'src/app/class/models/class.model';
export class StudentDetails {
  id!: string;

  email!: string;

  dob!: Date;

  age!: number;

  gender!: string;

  mobile!: number;

  displayName!: string;

  firstName!: string;

  lastName!: string;

  setDisplayName(displayName: string): void {
    if (displayName) {
      this.displayName = displayName;
      return;
    }
    if (this.firstName && this.lastName) {
      this.displayName = `${this.firstName} ${this.lastName}`;
    } else if (this.lastName && !this.firstName) {
      this.displayName = this.lastName;
    } else if (this.firstName && !this.lastName) {
      this.displayName = this.firstName;
    } else {
      this.displayName = String(this.id);
    }
  }
}
export class CodeInput {
  code!: string;

  bindInput(code: string) {
    this.code = code;
    return this;
  }
}

export class WaitingList {
  createdAt?: number;

  source?: string;

  studentDetails?: StudentDetails;
}
@Injectable({
  providedIn: 'root',
})
export class StudentDetailsAdapter implements Adapter<StudentDetails> {
  adapt(data: any): StudentDetails {
    {
      let studentDetails = new StudentDetails();
      try {
        studentDetails.id = data.id;
        studentDetails.email = data.email;
        //studentDetails.dob = data.dob;
        studentDetails.dob = new Date(data?.dob);
        if (data?.dob) {
          const today: Date = new Date();
          const birthDate: Date = new Date(data?.dob);
          studentDetails.age = today.getFullYear() - birthDate.getFullYear();
        }
        studentDetails.gender = data.gender;
        studentDetails.mobile = data.mobile;
        studentDetails.firstName = data.firstName;
        studentDetails.lastName = data.lastName;
        studentDetails.setDisplayName(data?.displayName);
        //studentDetails.displayName = data.displayName;
      } catch (e) {
        console.log(e);
      }
      return studentDetails;
    }
  }
}

@Injectable({
  providedIn: 'root',
})
export class WaitListAdapter implements Adapter<WaitingList> {
  adapt(data: any): WaitingList {
    {
      let waitList = new WaitingList();
      try {
        waitList.createdAt = data.createdAt;
        waitList.source = data.source;
        waitList.studentDetails = data.studentDetails
          ? new StudentDetailsAdapter().adapt(data.studentDetails)
          : new StudentDetails();
      } catch (e) {
        console.log(e);
      }
      return waitList;
    }
  }
}

export class WeekRecurrence {
  id!: number;

  day!: string;
}

export class AddPlans {
  details?: Batch;

  batchId?: number;

  plans?: Plan;
}

export class BatchForm {
  data?: Term;

  batchId?: number;
}

export enum RecurrenceEnd {
  END_OF_DAY = 'Ends on this day',
  OCCURENCE_BEFORE_ENDS = 'Occurrence before ends',
}

export enum StudentSource {
  PAID = 'paid',
  ADMIN_ALLOCATED = 'admin_allocated',
  WAITLIST = 'waitlist',
  TRIAL = 'trial',
  PENDING = 'pending',
  DRAFT = 'draft',
}
export enum AllocateStudentError {
  STUDENT_ALREADY_ENROLLED = 'error_student_already_existed_as_batch_student',
  STUDENT_CAPACITY_EXCEEDED = 'error_paid_student_capacity_exceeded',
}

export enum RecurrenceType {
  DAYS = 'Days',
  WEEKS = 'Weeks',
}
export enum DiscountMode {
  PERCENTAGE = 'percentage',
  FLAT = 'flat',
}
export enum CriteriaMode {
  AGE = 'Age',
  GENDER = 'Gender',
}

export enum Status {
  PUBLISHED = 'published',
  DRAFT = 'draft',
}
export enum CustomWeek {
  SELECTED = 'customWeekSelected',
  DEFAULT = 'customeweekDefault',
}

export enum BatchDetailContext {
  BATCHDETAILS = 'batchDetails',
}

export enum BatchAction {
  BATCH_CANCELLATION = 'batch_cancellation',
  UNPUBLISHED = 'unpublish_batch',
  PUBLISHED = 'published',
  ALLOCATE_STUDENT = 'allocateStudent',
  CAPACITY_EXCEEDED = 'capacityExceeded',
  CLASS_CANCELLATION = 'class_cancellation',
  CONFLICT_CLASS = 'conflict classes',
  START_CLASS = 'Start_class',
  COMPLETE_CLASS = 'Complete_ class',
  ADMIN_REWARD = 'admin_reward',
  DRAFT = 'draft',
  CANCELLED = 'cancelled',
  UNENROLLED = 'error_job_details_not_found',
  UNPUBLISH = 'unpublish',
  COMPLETED = 'completed',
}

export enum StartClassError {
  ERROR_INVALID_INSTRUCTOR_ID = 'error_invalid_instructor_id_to_start_class',
}

export enum Attendance {
  YET_TO_START = 'yet to start',
  COMPLETED = 'completed',
}

export enum CancelAction {
  CANCEL_BATCH = 'cancel_batch',
  CANCEL_CLASS = 'cancel_class',
}

export enum FormLabel {
  COUNT = 'Count',
  NO_OF_OCCURRENCES = 'no.of occurrences',
}
export class BatchInput {
  key!: string;

  name?: string;

  reason?: string;
}
export class CancelData {
  batchId?: number;

  action?: string;

  refundType?: string;

  maxCapacity?: number;

  studentCount?: number;

  batchTitle?: string;

  featureDate?: Date;

  id?: number;
}

export enum EligibilityError {
  ENROLLEMENT_CONFLICT = 'error_existing_enrollments_not_matched',
  BATCH_NOT_FOUND = 'error_batch_not_found',
  BATCH_CLASS_NOT_FOUND = 'error_batch_class_not_found',
}

export enum CancelErrors {
  ERROR_INVALID_REFUND_TYPE = 'error_refund_type_must_be_either_reward_or_source_account',
  ERROR_REFUND_TYPE_MUST_BE_STRING = 'error_refund_type_must_be_string',
  ERROR_CANCEL_REASON_REQUIRED = 'error_cancel_reason_is_required',
  ERROR_INVALID_CANCEL_REASON = 'error_invalid_cancel_reason',
  ERROR_BATCH_ALREADY_CANCELLED = 'error_batch_already_cancelled',
  ERROR_BATCH_NOT_FOUND = 'error_batch_not_found',
}

export enum CreateBatchError {
  MAX_OCCURENCE_ERROR = 'error_number_exceeded_occurences',
  INVALID_MAX_OCCURENCES = 'error_invalid_maximum_end_of_occurences',
  ERROR_LOCATION_CONFLICT_FOR_APPLICABLE_BATCH_IDS = 'error_location_conflict_for_applicable_batch_ids',
  ERROR_APPLICABLE_BATCH_CROSSED_ENDDATE = 'error_applicable_batch_crossed_enddate',
  ERROR_APPLICABLE_BATCH_IDS_DATE_CONFLICT = 'error_applicable_batch_ids_date_conflict',
  ERROR_INVALID_INSTRUCTOR_ID = 'error_invalid_instructor_id',
  ERROR_BATCH_OCCURRENCES_HAS_EXCEEDED = 'error_batch_occurences_exceeded',
  ERROR_CLASS_SHOULD_BE_SAME_DATE = 'error_recurrence_fromDate_and_toDate_should_be_same_day',
  ERROR_BATCH_END_DATE_NOT_VALID = 'error_batch_end_date_not_valid',
  ERROR_BATCH_START_DATE_NOT_VALID = 'error_batch_start_date_not_valid',
  ERROR_END_DATE_CONFLICT = 'error_recurrence_end_date_conflict',
  ERROR_INVALID_APPLICABLE_BATCHIDS = 'error_invalid_applicableBatchIds',
}

export enum PublishErrors {
  ERROR_INSTRUCTOR_CLASSES_CONFLICT = 'error_instructor_classes_conflict',
  ERROR_INSTRUCTOR_NOT_FOUND = 'error_instructor_not_found_for_batch',
  ERROR_OVERRIDE_FALSE_SCHEDULE_CONFLICT = 'error_existing_published_batch_schedule_conflict',
  ERROR_BATCH_ALREADY_STARTED = 'error_batch_already_started',
}

export enum CancelClassErrors {
  ERROR_INVALID_CANCEL_ID = 'error_invalid_cancel_id',
  ERROR_INVALID_CANCEL_REASON = 'error_invalid_cancel_reason',
  ERROR_CLASS_ALREADY_CANCELLED = 'error_class_already_cancelled',
  ERROR_CLASS_NOT_FOUND = 'error_class_not_found',
  ERROR_CLASS_ID_IS_REQUIRED = 'error_class_id_is_required',
}

export enum EditFrequencyErrors {
  CONST_ERROR_CAN_NOT_UPDATE_PUBLISHED_BATCH_FREQUENCY = 'cannot_update_published_batch_frequency',
  CONST_ERROR_BATCH_ID_REQUIRED = 'error_batch_id_required',
  CONST_ERROR_BATCH_NOT_VALID = 'batch_id_not_valid',
  CONST_ERROR_LOCATIONID_NOT_VALID = 'error_locationId_not_valid',
  CONST_ERROR_OVERRIDE_FALSE_SCHEDULE_CONFLICT = 'error_existing_published_batch_schedule_conflict',
  CONST_ERROR_END_DATE_CONFLICT = 'error_recurrence_end_date_conflict',
  CONST_ERROR_BATCH_START_DATE_NOT_VALID = 'error_batch_start_date_not_valid',
  CONST_ERROR_BATCH_END_DATE_NOT_VALID = 'error_batch_end_date_not_valid',
  CONST_ERROR_BATCH_OCCURRENCES_HAS_EXCEEDED = 'error_batch_occurences_exceeded',
  CONST_ERROR_UNABLE_TO_UPDATE_BATCH_FREQUENCY = 'error_unable_to_update_batch_frequency',
}

export class UpdateEligibility {
  override?: boolean;

  eligibilityCriteria?: {
    key?: string;
    compareOperator?: string;
    value?: string | number;
  }[];

  static BindForm(body: Batch, overRide: boolean): UpdateEligibility {
    const updateEligibility = new UpdateEligibility();
    updateEligibility.override = overRide;

    if (body.eligibilityCriteria) {
      updateEligibility.eligibilityCriteria = body.eligibilityCriteria.map(
        (criteria: EligibilityCriteria) => {
          if (
            criteria.key === 'age' &&
            criteria.value &&
            typeof criteria.value === 'string'
          ) {
            criteria.value = criteria.value;
          }
          return {
            key: criteria.key,
            compareOperator: criteria.compareOperator,
            value: criteria.value,
          };
        },
      );
    }

    return updateEligibility;
  }
}
export class Eligibility extends EligibilityCriteria {
  static BindForm(postBody: any): Eligibility {
    const eligibility = new Eligibility();
    eligibility.key = postBody.key;
    eligibility.compareOperator = postBody.compareOperator;
    eligibility.value = postBody.value;
    return eligibility;
  }
}

export class Plans extends Plan {
  static BindForm(postBody: any): Plans {
    const plans = new Plan();
    plans.discountType = postBody.discountType;
    const pricePlans: number[] = [];
    postBody.applicableBatchIds.forEach((value: Batch) => {
      if (value.id) pricePlans.push(value.id);
    });
    plans.applicableBatchIds = pricePlans;
    plans.title = postBody.title;
    plans.discountValue = postBody.discountValue;
    return plans;
  }
}
export class CreateBatch extends Batch {
  termId!: number;

  feePerClass!: number;

  eligiblilityCriteria!: EligibilityCriteria[];

  allowEnrollmentDuringTenure!: boolean;

  chargeForCompleteClasses!: boolean;

  static BindForm(
    postBody: any,
    editFromTime: string,
    editEndTime: string,
    endDate: boolean,
    occurence: boolean,
    editDateTime?: string,
  ): CreateBatch {
    const createBatch = new CreateBatch();
    createBatch.termId = postBody.termId;

    createBatch.title = postBody.title;
    createBatch.description = postBody.description;
    createBatch.instructor = postBody.instructor;
    createBatch.feePerClass = parseFloat(postBody.feePerClass);
    createBatch.maxCapacity = postBody.maxCapacity;
    createBatch.recurring = postBody.recurring;
    createBatch.from = new Date(editFromTime);
    createBatch.allowEnrollmentDuringTenure =
      postBody.allowEnrollmentDuringTenure;
    createBatch.chargeForCompleteClasses = postBody.chargeForCompleteClasses;

    if (postBody.recurring) {
      if (postBody.frequency === 1) {
        delete postBody.repeatOn;
      }
      if (endDate) {
        postBody.endAfterOccurrences = null;
      } else if (occurence) {
        delete postBody.endDate;
      }
      createBatch.recurringPattern = {
        from: new Date(editFromTime),
        to: new Date(editEndTime),
        interval: 3,
        neverEnd: false,
        endDate: editDateTime ? new Date(editDateTime) : undefined,
        endAfterOccurrences: postBody.endAfterOccurrences,
        frequency: postBody.frequency,
        repeatEvery: postBody.repeatEvery,
        repeatOn: postBody.repeatOn,
      };
    } else {
      createBatch.to = new Date(editEndTime);
    }

    createBatch.eligiblilityCriteria = postBody.eligibilityCriteria.map(
      (data: any) => Eligibility.BindForm(data),
    );
    // createBatch.plans = postBody.plans.map((data: any) => Plans.BindForm(data));
    return createBatch;
  }
}

export class Cancel {
  cancelReason!: string;

  refundType!: string;

  text?: boolean;

  cancelReasonId?: number;

  static cancelBindForm(postBody: any): Cancel {
    const action = new Cancel();
    action.refundType = postBody?.refundType;
    if (postBody.refundType === RefundType.FORM_SOURCE_ACCOUNT) {
      action.refundType = RefundType.SOURCE_ACCOUNT;
    }
    if (postBody.refundType === RefundType.FORM_REWARDS) {
      action.refundType = RefundType.REWARDS;
    }
    if (postBody.cancelReasonId === RefundType.FORM_OTHERS) {
      action.cancelReason = postBody?.cancelReason;
    } else {
      action.cancelReasonId = postBody?.cancelReasonId;
    }
    action.text = postBody?.text;
    return action;
  }
}

export class ChangeInstructor {
  batchDetails?: Batch;

  classDetails?: Session;
}
