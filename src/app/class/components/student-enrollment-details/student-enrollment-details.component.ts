import { Component, Inject } from '@angular/core';
import { MAT_DIALOG_DATA } from '@angular/material/dialog';
import {
  ClassService,
  InvoiceDetailsResponse,
} from '../../services/class.service';
import { SubscriptionBase } from 'src/app/global/utils/subscription-base';
import { InvoiceDetails } from '../../models/invoice-details';
import {
  EnrollmentQuestionAndAnswers,
  EnrollmentStatus,
} from '../../models/class-constant';
import { Items } from 'src/app/global/models/invoice-item';
import { Plan } from 'src/app/batch/models/plan';
import { MatTabChangeEvent } from '@angular/material/tabs';
import { MatSnackBar } from '@angular/material/snack-bar';
import { TranslateService } from '@ngx-translate/core';
import { LookupData } from 'src/app/global/models/global-constants';
import { MatTableDataSource } from '@angular/material/table';
import {
  EnrollmentDetail,
  EnrollmentDetailsResponse,
} from '../../models/enrollments';

@Component({
  selector: 'app-student-enrollment-details',
  templateUrl: './student-enrollment-details.component.html',
  styleUrls: ['./student-enrollment-details.component.scss'],
})
export class StudentEnrollmentDetailsComponent extends SubscriptionBase {
  public invoiceDetails!: InvoiceDetails;

  public status = EnrollmentStatus;

  public registrationItems?: Items[];

  public plan?: Plan;

  public items?: Items[];

  public displayPlan: boolean = false;

  public enrollmentAnswers?: EnrollmentDetailsResponse;

  public enrollmentQuestions?: any;

  public showDetailError?: boolean;

  public detailErrorMessage?: string;

  public invoiceLoader?: boolean;

  public defaultItemTitle?: string;

  public medicalDetailTitle?: string;

  public allergyTitleArr?: any;

  public guardianTitleArr?: any;

  public medicalHistoryTitle?: string;

  public guardianTitle?: string;

  public firstGuardianTitle?: string;

  public secondGuardianTitle?: string;

  public emergencyContactTitle?: string;

  public memberOptions: LookupData[] = [];

  public guardian1!: string;

  public guardian2!: string;

  public emergencyContact!: string;

  public enrollmentText = EnrollmentQuestionAndAnswers;

  public planPrice?: number;

  public baseItem!: Items;

  public dataSource = new MatTableDataSource<EnrollmentDetail>();

  public displayedColumns = [
    'name',
    'age',
    'relation',
    'contactNumber',
    'address',
  ];

  constructor(
    @Inject(MAT_DIALOG_DATA) public data: string,
    private readonly classService: ClassService,
    private snackBar: MatSnackBar,
    private translate: TranslateService,
  ) {
    super();
  }

  ngOnInit() {
    this.getInvoiceDetails();
  }

  public detailTabChanged(event: MatTabChangeEvent) {
    if (event.index === 1 && this.invoiceDetails?.orderId) {
      this.getEnrollmentQuestions(this.invoiceDetails?.orderId);
      this.getEnrollmentAnswers(this.invoiceDetails?.orderId);
    } else {
      this.getInvoiceDetails();
    }
  }

  private getEnrollmentQuestions(orderId: string) {
    this.invoiceLoader = true;
    this.dataSubs.push(
      this.classService.getEnrollmentQuestions(orderId).subscribe({
        next: (res: any) => {
          if (res?.success) {
            this.enrollmentQuestions = res?.responseData;
            if (this.enrollmentQuestions?.enrollmentQuestions?.pages) {
              this.enrollmentQuestionsData(
                this.enrollmentQuestions?.enrollmentQuestions?.pages,
              );
            }
          } else {
            // this.showDetailError = true;
            this.detailErrorMessage = res.message;
            this.snackBar.open(
              this.translate.instant('GLOBAL.ERROR'),
              this.translate.instant('OK'),
              { duration: 5000 },
            );
          }
          this.invoiceLoader = false;
        },
        error(err) {
          console.log(err);
        },
      }),
    );
  }

  private getEnrollmentAnswers(orderId: string) {
    this.invoiceLoader = true;
    this.dataSubs.push(
      this.classService.getEnrollmentAnswers(orderId).subscribe({
        next: (res) => {
          if (res?.success && res.responseData) {
            this.enrollmentAnswers = res?.responseData;
            this.dataSource.data = this.enrollmentAnswers?.enrollmentDetails;
            // this.getAnswerDetails();
          } else {
            // this.showDetailError = true;
            this.detailErrorMessage = res.message;
            this.snackBar.open(
              this.translate.instant('GLOBAL.ERROR'),
              this.translate.instant('OK'),
              { duration: 5000 },
            );
          }
          this.invoiceLoader = false;
        },
        error(err) {
          console.log(err);
        },
      }),
    );
    this.invoiceLoader = false;
  }

  private enrollmentQuestionsData(enrollmentQuestions: any) {
    if (enrollmentQuestions) {
      const enrollmentQuestionPageTitle = enrollmentQuestions?.find(
        (item: any) =>
          item.type === EnrollmentQuestionAndAnswers.MEDICAL_DETAILS,
      );
      this.medicalDetailTitle = enrollmentQuestionPageTitle.title;

      const enrollAllergyTitleObject =
        enrollmentQuestionPageTitle.elements?.find(
          (item: any) =>
            item.title === EnrollmentQuestionAndAnswers.FILL_IN_DETAILS,
        );

      const enrollAllergyTitle = enrollAllergyTitleObject.elements?.filter(
        (item: any) =>
          item.name === EnrollmentQuestionAndAnswers.ALLERGIES_COMMENT ||
          item.name === EnrollmentQuestionAndAnswers.MEDICAL_HISTORY_COMMENT,
      );
      this.allergyTitleArr = enrollAllergyTitle;
    }
    const enrollmentQuestionPageGuardianTitle = enrollmentQuestions?.find(
      (item: any) =>
        item.type === EnrollmentQuestionAndAnswers.GUARDIAN_DROPDOWN,
    );
    this.guardianTitle = enrollmentQuestionPageGuardianTitle.title;

    const enrollmentGuardiansObject =
      enrollmentQuestionPageGuardianTitle.elements.find(
        (item: any) =>
          item.name === EnrollmentQuestionAndAnswers.REFERRAL_PANEL,
      );
    const guardianTitleArr = enrollmentGuardiansObject.elements.filter(
      (item: any) =>
        item.name === EnrollmentQuestionAndAnswers.GUARDIAN_1 ||
        item.name === EnrollmentQuestionAndAnswers.GUARDIAN_2 ||
        item.name === EnrollmentQuestionAndAnswers.EMERGENCY_CONTACT_NAME,
    );
    this.guardianTitleArr = guardianTitleArr;
  }

  private getInvoiceDetails(): void {
    this.invoiceLoader = true;
    this.dataSubs.push(
      this.classService
        .getInvoiceDetails(this.data)
        .subscribe((response: InvoiceDetailsResponse) => {
          if (response.success && response.responseData) {
            this.invoiceDetails = response?.responseData;
            if (
              this.invoiceDetails.priceBreakUp &&
              this.invoiceDetails.priceBreakUp?.subTotal
            ) {
              this.planPrice = this.invoiceDetails.priceBreakUp?.subTotal;
            }

            this.displayPlanItems();
          } else {
            this.showDetailError = true;
            this.snackBar.open(
              this.translate.instant('GLOBAL.ERROR'),
              this.translate.instant('OK'),
              { duration: 5000 },
            );
          }
          this.invoiceLoader = false;
        }),
    );
  }

  public displayPlanItems() {
    const defaultItem = this.invoiceDetails?.items?.find(
      (item) => item.default === true,
    );
    if (defaultItem) this.baseItem = defaultItem;

    const items = this.invoiceDetails?.items?.filter(
      (item) =>
        item.default === false &&
        item.itemType !== EnrollmentQuestionAndAnswers.REGISTRATION,
    );
    if (items && items.length) {
      this.items = items;
    }
    const registrationItem = this.invoiceDetails?.items?.filter(
      (item) => item.itemType === EnrollmentQuestionAndAnswers.REGISTRATION,
    );

    const plans = this.invoiceDetails?.items?.filter(
      (item) => item?.plan && Object.keys(item?.plan).length > 0,
    );
    if (plans) {
      this.displayPlan = true;
      this.plan = plans[0]?.plan;
    }
    this.defaultItemTitle =
      this.invoiceDetails?.items?.filter(
        (item) =>
          item.default &&
          item.itemType !== EnrollmentQuestionAndAnswers.REGISTRATION,
      )[0]?.title || items?.[0]?.title;
    this.registrationItems = registrationItem;
  }

  // public getAnswerDetails() {
  //   if (this.enrollmentAnswers) {
  //     this.guardian1 = this.enrollmentAnswers.guardianDetails.guardian1
  //       .displayName
  //       ? this.enrollmentAnswers.guardianDetails.guardian1.displayName
  //       : `${this.enrollmentAnswers.guardianDetails.guardian1.firstName}
  //         ${this.enrollmentAnswers.guardianDetails.guardian1.lastName}`;
  //     this.guardian2 = this.enrollmentAnswers.guardianDetails.guardian1
  //       .displayName
  //       ? this.enrollmentAnswers.guardianDetails.guardian2.displayName
  //       : `${this.enrollmentAnswers.guardianDetails.guardian2.firstName}
  //       ${this.enrollmentAnswers.guardianDetails.guardian2.lastName}`;

  //     this.emergencyContact = this.enrollmentAnswers.emergencyContact
  //       .displayName
  //       ? this.enrollmentAnswers.emergencyContact.displayName
  //       : `${this.enrollmentAnswers.emergencyContact.firstName}
  //       ${this.enrollmentAnswers.emergencyContact.lastName}`;
  //   }
  // }

  public addressSection(address: any): string {
    let locationName = '';
    const propertiesToInclude = [
      'street_name',
      'street_number',
      'suite',
      'city',
      'state_code',
      'postal_code',
      'country_code',
    ];

    locationName = propertiesToInclude
      .map((property) => address[property])
      .filter((value) => value) // Filters out any null or undefined values
      .join(', ');

    return locationName;
  }

  ngOnDestroy(): void {
    this.clearDataSubs();
  }
}
