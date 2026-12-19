import { Component, Inject, OnDestroy, ViewChild } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { SurveyNG } from 'survey-angular';
import {
  MamberResponse,
  StudentSelectionService,
} from '../../data-providers/student-selection.service';
import { ErrorMessage } from 'src/app/global/models/login-constant';
import { MatSnackBar } from '@angular/material/snack-bar';
import { TranslateService } from '@ngx-translate/core';
import { Converter } from 'showdown';
import {
  Model,
  ServerValidateQuestionsEvent,
  ValidatedErrorsOnCurrentPageEvent,
} from 'survey-core';
import { themeJson } from 'src/app/global/components/onboarding/theme';
import { MatStepper } from '@angular/material/stepper';
import { StepperSelectionEvent } from '@angular/cdk/stepper';
import { MemberDetail } from '../../models/add-member';
import {
  MAT_DIALOG_DATA,
  MatDialog,
  MatDialogRef,
} from '@angular/material/dialog';
import { BreakpointObserver } from '@angular/cdk/layout';
import { StepperOrientation } from '@angular/material/stepper';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { EnrollClassPopupComponent } from '../enroll-class-popup/enroll-class-popup.component';
import { EnrollAdressComponent } from '../enroll-address/enroll-address.component';
import { SubscriptionBase } from 'src/app/global/utils/subscription-base';

@Component({
  selector: 'app-add-member',
  templateUrl: './add-member.component.html',
  styleUrls: ['./add-member.component.scss'],
})
export class AddMemberComponent extends SubscriptionBase implements OnDestroy {
  public memberLoader?: boolean;

  public showError?: boolean;

  public errorMessage?: String;

  public currentIndex = 0;

  public pages?: any[];

  public showStapper: boolean = true;

  @ViewChild('stepper', { static: false }) stepper?: MatStepper;

  public survey?: Model;

  stepperManualOverride: boolean = false;

  private memberJson: any;

  public isSmallScreen: boolean = false;

  stepperOrientation!: Observable<StepperOrientation>;

  constructor(
    private readonly onboardingService: StudentSelectionService,
    private readonly snackBar: MatSnackBar,
    private readonly translate: TranslateService,
    private readonly matDialogRef: MatDialogRef<AddMemberComponent>,
    private dialog: MatDialog,
    private breakpointObserver: BreakpointObserver,
    @Inject(MAT_DIALOG_DATA) public isReference: boolean,
  ) {
    super();
  }

  ngOnInit() {
    if (this.isReference) {
      this.getAddMemberQuestions();
    } else {
      this.questionWithoutReference();
    }

    this.stepperOrientation = this.breakpointObserver
      .observe('(min-width: 600px)')
      .pipe(map(({ matches }) => (matches ? 'horizontal' : 'vertical')));
  }

  private questionWithoutReference() {
    this.memberLoader = true;
    this.dataSubs.push(
      this.onboardingService
        .questionWithoutReference()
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

  private getAddMemberQuestions(): void {
    this.memberLoader = true;
    this.dataSubs.push(
      this.onboardingService.getAddMemberQuestions().subscribe((res: any) => {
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
      this.survey.validateCurrentPage();
      // If not allowed, prevent the step change
      if (!this.survey.isCurrentPageValid) {
        setTimeout(() => {
          if (this.stepper) {
            this.stepperManualOverride = true;
            this.stepper.selectedIndex = event.previouslySelectedIndex;
          }
        }, 100);
        return;
      }
      const previousData = JSON.parse(JSON.stringify(this.survey.data));
      setTimeout(() => {
        if (this.survey) {
          this.preFilledForm(previousData);
          this.survey.currentPageNo = currentIndex;
        }
      }, 100);
    }
  }

  private surveyPrerequisites(survey: Model) {
    var converter = new Converter();
    // survey.onUpdateQuestionCssClasses.add((_survey, options) => {
    //   if (options.question.name === 'lastName') {
    //     options.cssClasses['root'] += ' test1';
    //   }
    // });
    survey.pagePrevText = 'Back';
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

  private commonSurveySetup(survey: Model): void {
    SurveyNG.render('surveyContainer', { model: survey });
    this.surveyPrerequisites(survey);
    survey.onComplete.add((sender) => this.addMember(sender.data));
    survey.applyTheme(themeJson);
    this.handleCurrentPageChange(survey);
    survey.showProgressBar = 'top';
    document.body.style.backgroundColor = 'var(--color1)';
  }

  private setupOnboardingForm(surveyJson: any): void {
    this.pages = surveyJson.pages;
    this.survey = new Model(surveyJson);
    this.commonSurveySetup(this.survey);
  }

  private addMember(formData: any): void {
    const memberDetail = formData;
    const data = MemberDetail.bindFormData(formData);

    this.dataSubs.push(
      this.onboardingService.addMember(data).subscribe({
        next: (response: MamberResponse) => {
          if (response.success) {
            // this.matDialogRef.close(true);
            if (response.id) {
              this.openConformationDialog(response.id);
            }

            this.snackBar.open(
              this.translate.instant('MEMBERS.MEMBER_ADD_SUCCESSFULLY'),
              this.translate.instant('OK'),
              { duration: 5000 },
            );
          } else {
            if (this.stepper) {
              this.stepper.selectedIndex = 0;
            }
            this.preFilledForm(memberDetail);
            this.snackBar.open(
              this.translate.instant('MEMBERS.MEMBER_ADD_UNSUCCESSFUL'),
              this.translate.instant('OK'),
              { duration: 5000 },
            );
          }
        },
        error: (err) => console.log(err),
      }),
    );
  }

  private openConformationDialog(id: string) {
    this.dataSubs.push(
      this.dialog
        .open(EnrollClassPopupComponent, {
          panelClass: ['custommodal', 'continueOnboardingForm'],
          width: '470px',
          disableClose: true,
        })
        .afterClosed()
        .subscribe((data) => {
          if (data === true) {
            this.getCompleteOnboardingQuestions(id);
          } else {
            this.matDialogRef.close(true);
          }
        }),
    );
  }

  private getCompleteOnboardingQuestions(id: string) {
    this.dataSubs.push(
      this.dialog
        .open(EnrollAdressComponent, {
          width: '700px',
          panelClass: ['custommodal', 'customSurveyAddressPopup'],
          disableClose: true,
          data: id,
        })
        .afterClosed()
        .subscribe(() => {
          this.matDialogRef.close(true);
        }),
    );
  }

  private preFilledForm(memberDetail: MemberDetail): void {
    this.pages = this.memberJson.pages;
    this.survey = new Model(this.memberJson);
    for (const [key, value] of Object.entries(memberDetail)) {
      this.survey.setValue(key, value);
    }
    this.commonSurveySetup(this.survey);
  }

  private handleCurrentPageChange(survey: Model) {
    survey.onCurrentPageChanged.add(({ isNextPage, isPrevPage }) => {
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

  public ngOnDestroy() {
    this.clearDataSubs();
  }
}
