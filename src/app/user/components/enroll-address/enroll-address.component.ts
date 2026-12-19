import { Component, Inject, OnDestroy } from '@angular/core';
import {
  PostAddressResponse,
  StudentSelectionService,
} from '../../data-providers/student-selection.service';
import { ErrorMessage } from 'src/app/global/models/login-constant';
import { MatSnackBar } from '@angular/material/snack-bar';
import { TranslateService } from '@ngx-translate/core';
import { SurveyNG } from 'survey-angular';
import { Model, ValidatedErrorsOnCurrentPageEvent } from 'survey-core';
import { themeJson } from 'src/app/global/components/onboarding/theme';
import { Converter } from 'showdown';
import { Onboarding } from 'src/app/global/models/onboarding';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { SubscriptionBase } from 'src/app/global/utils/subscription-base';

@Component({
  selector: 'app-enroll-adress',
  templateUrl: './enroll-address.component.html',
  styleUrls: ['./enroll-address.component.scss'],
})
export class EnrollAdressComponent
  extends SubscriptionBase
  implements OnDestroy
{
  public showError?: boolean;

  private memberJson: any;

  public errorMessage?: String;

  public memberLoader?: boolean;

  public survey?: Model;

  public onboardingData?: {
    [k: string]: any;
  };

  constructor(
    private readonly studentSelectionService: StudentSelectionService,
    private readonly snackBar: MatSnackBar,
    private readonly translate: TranslateService,
    @Inject(MAT_DIALOG_DATA) public memberId: string,
    private matDialogRef: MatDialogRef<EnrollAdressComponent>,
  ) {
    super();
  }

  ngOnInit() {
    this.getCompleteOnboardingQuestions();
  }

  private getCompleteOnboardingQuestions(): void {
    this.memberLoader = true;
    this.dataSubs.push(
      this.studentSelectionService
        .getCompleteOnboardingQuestions()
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

  private setupOnboardingForm(surveyJson: any): void {
    this.survey = new Model(surveyJson);
    this.commonSurveySetup(this.survey);
  }

  private commonSurveySetup(survey: Model): void {
    SurveyNG.render('surveyContainer', { model: survey });
    this.surveyPrerequisites(survey);
    survey.onComplete.add((sender) => this.addAddress(sender.data));
    survey.applyTheme(themeJson);
    // this.handleCurrentPageChange(survey);
    survey.showProgressBar = 'top';
    document.body.style.backgroundColor = 'var(--color1)';
  }

  private surveyPrerequisites(survey: Model) {
    var converter = new Converter();
    // survey.onUpdateQuestionCssClasses.add((_survey, options) => {
    //   if (options.question.name === 'lastName') {
    //     options.cssClasses['root'] += ' test1';
    //   }
    // });
    survey.pagePrevText = 'Back';
    survey.completeText = 'Save information';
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
          options.cssClasses.page.root += ' referralCodePage';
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

      if (options.page.name === 'MedicalDetails') {
        if (options.cssClasses.page?.root) {
          options.cssClasses.page.root += ' MedicalDetailsPage';
        } else {
          options.cssClasses.page.root += ' MedicalDetailsPage';
        }
      }
    });

    //Panel level Custom css classes

    survey.onUpdatePanelCssClasses.add((_survey, options) => {
      if (options.panel.name === 'userDetailsPanel') {
        options.cssClasses.panel.content += ' userDetailsPanelContent';
      }

      if (options.panel.name === 'conscentPage') {
        options.cssClasses.panel.content += ' termsPanelContent';
      }

      if (options.panel.name === 'addressPanel') {
        options.cssClasses.panel.content += ' addressPanelContent';
      }
    });

    //Question Level Custom css classes
    survey.onUpdateQuestionCssClasses.add((_survey, options) => {
      if (options.question.name === 'set_password') {
        options.cssClasses.title += ' temporaryQuestionElement';
      }

      if (options.question.name === 'ageConsent') {
        options.cssClasses.headerTop += ' temporaryQuestionElement';
        options.cssClasses.rootRow += ' removeMargin';
      }

      if (options.question.name === 'address') {
        options.cssClasses.title += ' temporaryQuestionElement';
      }

      if (options.question.name === 'addressPanel') {
        options.cssClasses.title += ' temporaryQuestionElement';
      }
    });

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

  private addAddress(formData: any) {
    this.memberLoader = true;
    this.onboardingData = formData;
    const data = new Onboarding(formData);
    this.dataSubs.push(
      this.studentSelectionService.postAddress(data, this.memberId).subscribe({
        next: (response: PostAddressResponse) => {
          if (response.success) {
            this.matDialogRef.close(true);
          } else {
            this.getCompleteOnboardingQuestions();
            this.snackBar.open(
              this.translate.instant('GLOBAL.ERROR'),
              this.translate.instant('OK'),
              { duration: 5000 },
            );
          }
          this.memberLoader = false;
        },
        error(err) {
          console.log(err);
        },
      }),
    );
  }

  public ngOnDestroy() {
    this.clearDataSubs();
  }
}
