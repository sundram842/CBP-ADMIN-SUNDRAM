import { Injectable } from '@angular/core';
import { Adapter } from 'src/app/global/utils/adapter';
import { Plan, PlanAdapter } from './plan';
import { BasicUserInfo } from 'src/app/user/models/eligible-user';
import { Profile } from 'src/app/models/profile.model';
import { EligibilityCriteria } from './eligibility-criteria';
export class Discount {
  discountMode: string = '';

  discountValue: number = 0;

  discountPaidFor: string = '';

  applicableBatches: string[] = [];
}
export class Batch {
  id?: number;

  batchCode?: string;

  title?: string;

  batch?: string;

  description?: string;

  term?: Term;

  studentsCount?: number;

  from?: Date;

  to?: Date;

  plans?: Plan[] = [];

  location?: Location;

  recurring?: boolean;

  feePerSession?: string;

  maxCapacity?: number;

  recurringPattern?: RecurringPattern;

  instructor?: BasicUserInfo;

  status?: string;

  tags?: string;

  gender?: string;

  minAge?: string;

  maxAge?: string;

  startDate?: Date;

  startTime?: string;

  endTime?: string;

  feePerClass?: number;

  repeatEvery?: number;

  frequency?: number;

  endAfterOccurrences?: number;

  endDate?: Date;

  discounts?: Discount[];

  eligibilityCriteria?: EligibilityCriteria[];

  classesCount?: number;

  visibility?: boolean;

  repeatOn?: number[];

  allowEnrollmentDuringTenure!: boolean;

  chargeForCompleteClasses!: boolean;
}

@Injectable({
  providedIn: 'root',
})
export class DiscountAdapter implements Adapter<Discount> {
  adapt(data: any): Discount {
    {
      let discount = new Discount();
      try {
        discount.discountMode = data.discountMode ?? '';
        discount.discountValue = data.discountValue ?? '';
        discount.discountPaidFor = data.discountPaidFor ?? '';
        discount.applicableBatches = data.applicableBatches ?? [];
      } catch (e) {
        console.log(e);
      }
      return discount;
    }
  }
}

@Injectable({
  providedIn: 'root',
})
export class EligibilityCriteriaAdapter
  implements Adapter<EligibilityCriteria>
{
  adapt(data: any): EligibilityCriteria {
    {
      let eligibilityCriteria = new EligibilityCriteria();
      try {
        eligibilityCriteria.key = data.key;
        eligibilityCriteria.compareOperator = data.compareOperator;
        eligibilityCriteria.value = data.value;
      } catch (e) {
        console.log(e);
      }
      return eligibilityCriteria;
    }
  }
}
export class Location {
  id!: number;

  slug?: string;

  displayName!: string;

  streetName!: string;

  streetNumber!: number;

  city!: string;

  stateCode?: string;

  state!: string;

  postalCode!: string;

  countryCode!: string;

  country!: string;

  latitude?: string;

  longitude?: string;

  locationFullName!: string;
}

@Injectable({
  providedIn: 'root',
})
export class LocationAdapter implements Adapter<Location> {
  adapt(data: any) {
    const location = new Location();
    try {
      location.id = data?.id;
      location.streetName = data?.streetName;
      location.streetNumber = data?.streetNumber;
      location.slug = data?.slug;
      location.displayName = data?.displayName;
      location.city = data.city;
      location.state = data?.state;
      location.stateCode = data.stateCode;
      location.postalCode = data?.postalCode;
      location.countryCode = data?.countryCode;
      location.country = data?.country;
      location.latitude = data?.latitude;
      location.longitude = data?.longitude;

      let locationName = '';
      if (location) {
        const propertiesToInclude: (keyof typeof location)[] = [
          'streetNumber',
          'streetName',
          'city',
          'state',
          'country',
          'postalCode',
        ];
        locationName += propertiesToInclude
          .map((property) => {
            if (!location[property]) {
              if (property === 'state') {
                return location.stateCode;
              }
              if (property === 'country') {
                return location.countryCode;
              }
            }
            return location[property];
          })
          .filter((value) => value)
          .join(', ');
        location.locationFullName = locationName;
      }
    } catch (e) {
      console.log(e);
    }
    return location;
  }
}

export class RecurringPattern {
  id?: number;

  from?: Date;

  to?: Date;

  interval?: number | string;

  neverEnd?: boolean;

  endDate?: Date;

  endAfterOccurrences?: number;

  frequency?: number;

  repeatEvery?: number;

  repeatOn?: number[];

  showWeekRecurrence?: boolean;

  shouldRepeatEvery?: boolean;
}
@Injectable({
  providedIn: 'root',
})
export class RecurringPatternAdapter implements Adapter<RecurringPattern> {
  adapt(data: any): RecurringPattern {
    {
      let recurringPattern = new RecurringPattern();
      try {
        recurringPattern.id = data.id ?? 0;
        recurringPattern.from = data.from;
        recurringPattern.to = data.to;
        recurringPattern.interval = data.interval ?? '';
        recurringPattern.neverEnd = data.neverEnd ?? false;
        recurringPattern.endAfterOccurrences = data.endAfterOccurrences ?? '';
        recurringPattern.endDate = data.endDate;
        recurringPattern.frequency = data.frequency ?? '';
        recurringPattern.repeatEvery = data.repeatEvery ?? 0;
        recurringPattern.repeatOn = data.repeatOn ?? '';
        if (data.frequency == 2) {
          recurringPattern.showWeekRecurrence = true;
        } else {
          recurringPattern.showWeekRecurrence = false;
        }
        if (data.repeatEvery === 1) {
          recurringPattern.shouldRepeatEvery = true;
        } else {
          recurringPattern.shouldRepeatEvery = false;
        }
      } catch (e) {
        console.log(e);
      }
      return recurringPattern;
    }
  }
}
@Injectable({
  providedIn: 'root',
})
export class InstructorAdapter implements Adapter<BasicUserInfo> {
  adapt(data: any): BasicUserInfo {
    let instructor = new BasicUserInfo();
    try {
      instructor.id = data.id;
      instructor.firstName = data.firstName;
      instructor.lastName = data.lastName;
      instructor.setDisplayName(data.displayName);
    } catch (e) {
      console.log(e);
    }
    return instructor;
  }
}
@Injectable({
  providedIn: 'root',
})
export class BatchAdapter implements Adapter<Batch> {
  adapt(data: any) {
    {
      let batch = new Batch();
      const discountsAdapter = new DiscountAdapter();
      const eligibilityCriteriaAdapter = new EligibilityCriteriaAdapter();
      try {
        batch.allowEnrollmentDuringTenure = data?.allowEnrollmentDuringTenure;
        batch.chargeForCompleteClasses = data?.chargeForCompleteClasses;
        batch.id = data.id ?? 0;
        batch.batchCode = data.batchCode ?? '';
        batch.title = data.title ?? '';
        batch.batch = data.batch ?? '';
        batch.from = new Date(data.from);
        batch.to = new Date(data.to);
        batch.plans =
          data.plans && data.plans.length
            ? data.plans.map((plan: any) => new PlanAdapter().adapt(plan))
            : [];
        batch.description = data.description ?? '';
        batch.term = data.term;
        batch.studentsCount = data.studentsCount;
        batch.location = data.location
          ? new LocationAdapter().adapt(data.location)
          : new Location();
        batch.recurring = data.recurring ?? false;
        batch.feePerSession = data.feePerClass ?? 0;
        batch.maxCapacity = data.maxCapacity ?? 0;
        batch.recurringPattern = data.recurringPattern
          ? new RecurringPatternAdapter().adapt(data.recurringPattern)
          : new RecurringPattern();
        if (data.instructor) {
          batch.instructor = data.instructor
            ? new InstructorAdapter().adapt(data.instructor)
            : new BasicUserInfo();
        }
        batch.status = data.status ?? '';
        batch.tags = data.tags ?? '';
        batch.minAge = data.minAge ?? '';
        batch.maxAge = data.maxAge ?? '';
        batch.gender = data.gender ?? '';
        batch.startTime = data.startTime ?? '';
        batch.endTime = data.endTime ?? '';
        // batch.repeatCount = data.repeatCount ?? '';
        // batch.recurrenceEndType = data.recurrenceEndType ?? '';
        // batch.weekRecurrence = data.weekRecurrence ?? '';
        // batch.recurrenceEnds = data.recurrenceEnds ?? '';
        // batch.recurrenceEndDate = data.recurrenceEndDate ?? '';
        // batch.occurrenceType = data.occurrenceType ?? '';
        batch.classesCount = data.classesCount ?? '';
        batch.visibility = data.visibility ?? false;
        const eligibilityCriteria = data.eligibilityCriteria;
        if (eligibilityCriteria instanceof Array) {
          batch.eligibilityCriteria = eligibilityCriteria.map((e: any) =>
            eligibilityCriteriaAdapter.adapt(e),
          );
        }
        //batch.discounts = data.discounts ? new DiscountAdapter().adapt(data.subscription) : new Discount();
        const environmentDetails = data.discounts;
        if (environmentDetails instanceof Array) {
          batch.discounts = environmentDetails.map((e: any) =>
            discountsAdapter.adapt(e),
          );
        }
      } catch (e) {
        console.log(e);
      }
      return batch;
    }
  }
}

export class Term {
  id?: number;

  code?: string;

  title?: string;
}

@Injectable({
  providedIn: 'root',
})
export class TermAdapter implements Adapter<Term> {
  adapt(data: any): Term {
    {
      let term = new Term();
      try {
        term.id = data.id;
        term.code = data.code;
        term.title = data.title;
      } catch (e) {
        console.log(e);
      }
      return term;
    }
  }
}

export class Frequency {
  recurring?: boolean;

  from?: Date;

  to?: Date;

  recurringPattern?: Recurring;
}

@Injectable({
  providedIn: 'root',
})
export class FrequencyAdapter implements Adapter<Frequency> {
  adapt(data: any): Frequency {
    let frequency = new Frequency();
    try {
      frequency.recurring = data.recurring;
      frequency.from = data.from;
      frequency.recurringPattern = data.recurringPattern;
    } catch (e) {
      console.log(e);
    }
    return frequency;
  }
}

export class Recurring {
  from?: Date;

  to?: Date;

  interval?: number;

  neverEnd?: boolean;

  endAfterOccurrences?: string;

  endDate?: Date;

  frequency?: number;

  repeatEvery?: number;

  repeatOn?: number[];
}

@Injectable({
  providedIn: 'root',
})
export class RecurringAdapter implements Adapter<Recurring> {
  adapt(data: any): Recurring {
    let recurring = new Recurring();
    try {
      recurring.from = data.from;
      recurring.to = data.to;
      recurring.interval = data.interval;
      recurring.neverEnd = data.neverEnd;
      recurring.endDate = data.endDate;
      recurring.frequency = data.frequency;
      recurring.repeatEvery = data.repeatEvery;
    } catch (e) {
      console.log(e);
    }
    return recurring;
  }
}

// export class InstructorDetails{
//   id!:string;
//   displayName?:string;
//   firstName?:string;
//   lastName?:string;
// }

// export class Batch {
//   title!: string;
//   instructor?: string;
//   tags?: string;
// }

// @Injectable({
//   providedIn: 'root',
// })
// export class BatchAdapter implements Adapter<Batch> {
//   adapt(data: any) {
//     {
//       let batches = new Batch();
//       try {

//         batches.title = data.title ? data.title : '';
//         batches.instructor = data.instructor ? data.instructor : '';
//         batches.tags = data.tags ? data.tags : '';

//       } catch (e) {
//         console.log(e);
//       }
//       return batches;
//     }
//   }
// }

export class Instructors extends Profile {
  dob?: string;

  gender?: string;

  mobile!: string;

  displayName?: string;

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

@Injectable({
  providedIn: 'root',
})
export class InstructorsListAdapter implements Adapter<Instructors> {
  adapt(data: any): Instructors {
    const instructors = new Instructors();
    try {
      instructors.id = data?.id;
      instructors.email = data?.email;
      instructors.dob = data?.dob;
      instructors.gender = data?.gender;
      instructors.mobile = data?.mobile;
      instructors.firstName = data?.firstName;
      instructors.lastName = data?.lastName;
      instructors.setDisplayName(data?.displayName);
    } catch (e) {
      console.log(e);
    }
    return instructors;
  }
}

export class InstructorClasses {
  instructorId?: string;

  role?: string;

  instructorFirstName?: string;

  instructorLastName?: string;

  instructorAssignedBatches!: Batch[];
}

export enum BatchStatus {
  DRAFT = 'draft',
  PUBLISHED = 'published',
  UNPUBLISHED = 'unpublished',
  CANCELLED = 'cancelled',
  COMPLETED = 'completed',
}

@Injectable({
  providedIn: 'root',
})
export class InstructorClassesAdapter implements Adapter<InstructorClasses> {
  adapt(data: any): InstructorClasses {
    const instructorClasses = new InstructorClasses();
    try {
      instructorClasses.instructorId = data?.instructorId;
      instructorClasses.instructorFirstName = data?.instructorFirstName;
      instructorClasses.instructorLastName = data?.instructorLastName;
      instructorClasses.instructorAssignedBatches =
        data?.instructorAssignedBatches
          ? data?.instructorAssignedBatches.map((classes: Batch) =>
              new BatchAdapter().adapt(classes),
            )
          : new Batch();
    } catch (e) {
      console.log(e);
      throw e;
    }
    return instructorClasses;
  }
}
