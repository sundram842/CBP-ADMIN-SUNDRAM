import { Component, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { MatStepper } from '@angular/material/stepper';
import { Subscription, firstValueFrom } from 'rxjs';
import {
  Model,
  ServerValidateQuestionsEvent,
  ValidatedErrorsOnCurrentPageEvent,
} from 'survey-core';
import { StudentSelectionService } from '../../data-providers/student-selection.service';
import { MatSnackBar } from '@angular/material/snack-bar';
import { TranslateService } from '@ngx-translate/core';
import { MatDialog, MatDialogRef } from '@angular/material/dialog';
import { ErrorMessage } from 'src/app/global/models/login-constant';
import { SurveyNG } from 'survey-angular';
import { themeJson } from 'src/app/global/components/onboarding/theme';
import { Converter } from 'showdown';
import { StepperSelectionEvent } from '@angular/cdk/stepper';
import { SessionService } from 'src/app/global/services/session-service/session.service';
import { Router } from '@angular/router';
import { AddMemberComponent } from '../add-member/add-member.component';
import { EnrollDetail } from '../../models/add-member';
import { SubscriptionBase } from 'src/app/global/utils/subscription-base';
export interface EnrollmentAnswers {
  medicalAllergies: string;
  medicalHistory: string;
  emergencyContacts: string[];
  guardians: string[];
}
@Component({
  selector: 'app-enroll-student',
  templateUrl: './enroll-student.component.html',
  styleUrls: ['./enroll-student.component.scss'],
})
export class EnrollStudentComponent
  extends SubscriptionBase
  implements OnDestroy, OnInit
{
  public memberLoader?: boolean;

  private addMemberSub?: Subscription;

  public showError?: boolean;

  public errorMessage?: String;

  public currentIndex = 0;

  public pages?: any[];

  @ViewChild('stepper', { static: false }) stepper?: MatStepper;

  public survey?: Model;

  stepperManualOverride: boolean = false;

  private memberJson: any;

  constructor(
    private dialog: MatDialog,
    private readonly onboardingService: StudentSelectionService,
    private readonly snackBar: MatSnackBar,
    private readonly translate: TranslateService,
    private sessionService: SessionService,
    private matDialogRef: MatDialogRef<EnrollStudentComponent>,
    private router: Router, // private readonly matDialogRef: MatDialogRef<AddMemberComponent>
  ) {
    super();
  }

  ngOnInit() {
    this.getEnrollstudentQuestions();
  }

  close() {}

  onStepChange(event: StepperSelectionEvent): void {
    if (
      this.stepper?.selectedIndex === event.selectedIndex ||
      this.stepperManualOverride
    ) {
      this.stepperManualOverride = false;
      return;
    }
    // Get the current step index
    const currentIndex = event.selectedIndex;

    // Determine whether to allow the step change based on your conditions

    if (this.survey) {
      // this.survey.validateCurrentPage();
      // If not allowed, prevent the step change
      if (!this.survey.isPreviousPageValid) {
        setTimeout(() => {
          if (this.stepper) {
            this.stepperManualOverride = true;
            this.stepper.selectedIndex = event.previouslySelectedIndex;
          }
        }, 100);
        return;
      }

      // Save previous data and update the form
      const previousData = JSON.parse(JSON.stringify(this.survey.data));
      setTimeout(() => {
        if (this.survey) {
          this.preFilledForm(previousData);
          this.survey.currentPageNo = currentIndex;
        }
      }, 100);
    }
  }

  private preFilledForm(memberDetail: any): void {
    this.pages = this.memberJson.pages;
    this.survey = new Model(this.memberJson);
    for (const [key, value] of Object.entries(memberDetail)) {
      this.survey.setValue(key, value);
    }
    this.commonSurveySetup(this.survey);
  }

  private getEnrollstudentQuestions() {
    this.memberLoader = true;
    this.dataSubs.push(
      this.onboardingService
        .getEnrollstudentQuestions()
        .subscribe((res: any) => {
          if (res.success && res.data) {
            this.showError = false;
            res.data = JSON.parse(JSON.stringify(res.data));
            this.memberJson = res.data;
            this.setupOnboardingForm(this.memberJson);
          } else {
            this.showError = true;
            this.errorMessage = res.message;
            if (res.message === ErrorMessage.INVALID_CLIENT_ID) {
              this.snackBar.open(
                this.translate.instant('ONBOARDING.INVALID_CLIENT_ID'),
                this.translate.instant('OK'),
                { duration: 5000 },
              );
            } else {
              this.snackBar.open(
                this.translate.instant('GLOBAL.SOMETHING_WENT_WRONG'),
                this.translate.instant('OK'),
                { duration: 5000 },
              );
            }
          }
          this.memberLoader = false;
        }),
    );
  }

  private commonSurveySetup(survey: Model): void {
    SurveyNG.render('surveyContainer', { model: survey });
    this.surveyPrerequisites(survey);
    survey.onComplete.add((sender) => this.enrollStudent(sender.data));
    survey.applyTheme(themeJson);
    this.handleCurrentPageChange(survey);
    survey.showProgressBar = 'top';
    document.body.style.backgroundColor = 'var(--color1)';
  }

  private enrollStudent(formData: any) {
    const data = EnrollDetail.bindFormData(formData);
    const enrollmentAnswersString = JSON.stringify(data);
    this.sessionService.setEnrollData(enrollmentAnswersString);
    this.matDialogRef.close();
    this.snackBar.open(
      this.translate.instant('ENROLL.ENROLL_DETAILS_ADDED'),
      this.translate.instant('OK'),
      { duration: 5000 },
    );
  }

  private surveyPrerequisites(survey: Model) {
    var converter = new Converter();
    // survey.onUpdateQuestionCssClasses.add((_survey, options) => {
    //   if (options.question.name === 'lastName') {
    //     options.cssClasses['root'] += ' test1';
    //   }
    // });

    survey.onUpdatePageCssClasses.add((_survey, options) => {
      if (options.page.name === 'address') {
        if (options.cssClasses.page?.root) {
          options.cssClasses.page.root += ' addressPage';
        } else {
          options.cssClasses.page.root = ' addressPage';
        }
      }

      if (options.page.name === 'Password') {
        if (options.cssClasses.page?.root) {
          options.cssClasses.page.root += ' passwordPage';
        } else {
          options.cssClasses.page.root = ' passwordPage';
        }
      }

      if (options.page.name === 'userDetails') {
        if (options.cssClasses.page?.root) {
          options.cssClasses.page.root += ' userDetailsPage';
        } else {
          options.cssClasses.page.root = ' userDetailsPage';
        }
      }

      if (options.page.name === 'referralCode') {
        if (options.cssClasses.page?.root) {
          options.cssClasses.page.root += ' referralCodePage';
        } else {
          options.cssClasses.page.root = ' referralCodePage';
        }
      }

      if (options.page.name === 'conscentPage') {
        if (options.cssClasses.page?.root) {
          options.cssClasses.page.root += ' conscentPage';
        } else {
          options.cssClasses.page.root = ' conscentPage';
        }
      }

      if (options.page.name === 'extraInformation') {
        if (options.cssClasses.page?.root) {
          options.cssClasses.page.root += ' extraInformationPage';
        } else {
          options.cssClasses.page.root = ' extraInformationPage';
        }
      }

      if (options.page.name === 'medicalDetails') {
        if (options.cssClasses.page?.root) {
          options.cssClasses.page.root += ' medicalDetailsPage';
        } else {
          options.cssClasses.page.root += ' medicalDetailsPage';
        }
      }

      if (options.page.name === 'guardianDetails') {
        if (options.cssClasses.page?.root) {
          options.cssClasses.page.root += ' guardianDetailsPage';
        } else {
          options.cssClasses.page.root += ' guardianDetailsPage';
        }
      }
    });

    // ReferralCode Validation
    survey.onServerValidateQuestions.add(
      (_survey, { data, errors, complete }: ServerValidateQuestionsEvent) => {
        const referralCode = data.referralCode;
        if (!referralCode) {
          complete();
          return;
        }
        firstValueFrom(
          this.onboardingService.checkReferralCode(referralCode),
        ).then((response) => {
          if (!response.success) {
            errors.referralCode = response.message;
          }
          complete();
        });
      },
    );

    // Markdown to HTML conversion for question title
    survey.onTextMarkdown.add((_survey, options) => {
      //convert the markdown text to html
      var str = converter.makeHtml(options.text);
      //remove root paragraphs <p></p>
      str = str.substring(3);
      str = str.substring(0, str.length - 4);
      //set html
      options.html = str;
    });

    // Ignoring custom validations post validations
    survey.onValidatedErrorsOnCurrentPage.add(
      (_, options: ValidatedErrorsOnCurrentPageEvent) => {
        if (options.errors.find((e) => (!!e.text && !e.visible) || e.visible)) {
          return;
        }
        if (options.errors.length > 0) {
          if (this.survey?.ignoreValidation) {
            this.survey.ignoreValidation = false;
            return;
          }
          if (this.survey) {
            this.survey.ignoreValidation = true;
            this.survey.nextPage();
            if (this.survey.currentPageNo === this.survey.PageCount - 1) {
              this.survey.doComplete();
            }
            this.survey.ignoreValidation = false;
          }

          return;
        }
      },
    );
  }

  private setupOnboardingForm(surveyJson: any): void {
    this.pages = surveyJson.pages;
    this.survey = new Model(surveyJson);
    this.commonSurveySetup(this.survey);
  }

  private handleCurrentPageChange(survey: Model) {
    survey.onCurrentPageChanged.add((sender, { isNextPage, isPrevPage }) => {
      survey.ignoreValidation = false;
      if (this.stepper) {
        this.stepper.selectedIndex = survey.currentPageNo;
      }

      document.getElementById('custom_Back_btn')?.remove();
      document.getElementById('account_Create_btn')?.remove();
      const nextElement = document.getElementById('sv-nav-next');
      if (nextElement) {
        nextElement.style.display = 'block';
      }
      if (isNextPage) {
        this.currentIndex++;
      } else if (isPrevPage) {
        this.currentIndex--;
      }
    });
  }

  public addStudent() {
    this.dialog.open(AddMemberComponent, {
      width: '650px',
      panelClass: ['fullscreenpopup', 'addStudentPopup'],
      disableClose: true,
      data: false,
    });
  }

  ngOnDestroy(): void {
    this.clearDataSubs();
  }
}
