import { Component, Input, OnChanges, SimpleChanges } from '@angular/core';
import { EligibilityCriteria } from '../../../batch/models/eligibility-criteria';
import { Eligibility } from '../../../batch/models/batch-constants';
import { TranslateService } from '@ngx-translate/core';

interface CriteriaInfo {
  firstIteration?: boolean;
  items: EligibilityCriteria[];
  content?: string;
}

type EligibilityInfo = {
  [key in Eligibility]: CriteriaInfo;
};

@Component({
  selector: 'app-eligibility-criteria',
  templateUrl: './eligibility-criteria.component.html',
  styleUrls: ['./eligibility-criteria.component.scss'],
})
export class EligibilityCriteriaComponent implements OnChanges {
  @Input({ required: true }) eligibilityCriteria?: EligibilityCriteria[];

  public eligibility: typeof Eligibility = Eligibility;

  public eligibilityInfo: EligibilityInfo = {} as EligibilityInfo;

  public eligibilityTypes: Eligibility[] = [];

  public displayAge: boolean = false;

  public displayFor: boolean = false;

  constructor(private translateService: TranslateService) {}

  ngOnChanges(changes: SimpleChanges): void {
    if (!changes.eligibilityCriteria) {
      return;
    }
    if (
      changes.eligibilityCriteria &&
      changes.eligibilityCriteria.previousValue &&
      Array.isArray(changes.eligibilityCriteria.previousValue)
    ) {
      (
        changes.eligibilityCriteria.previousValue as EligibilityCriteria[]
      ).forEach((e) => {
        if (this.eligibilityInfo[e.key]) {
          delete this.eligibilityInfo[e.key];
        }
      });
    }
    if (
      changes.eligibilityCriteria &&
      changes.eligibilityCriteria.currentValue &&
      Array.isArray(changes.eligibilityCriteria.currentValue)
    ) {
      (
        changes.eligibilityCriteria.currentValue as EligibilityCriteria[]
      ).forEach((e) => {
        if (this.eligibilityInfo[e.key]) {
          this.eligibilityInfo[e.key].items.push(e);
        } else {
          this.eligibilityInfo[e.key] = {
            firstIteration: false,
            items: [e],
            content: '',
          };
        }
      });
    }
    this.eligibilityInfo.age?.items.sort(
      (a, b) => Number(a.value) - Number(b.value),
    );
    this.eligibilityTypes = this.eligibilityInfo
      ? (Object.keys(this.eligibilityInfo).sort() as Eligibility[])
      : [];

    // Sample data used for testing scenarios
    // this.eligibilityInfo.age = {
    //   firstIteration: false,
    //   items: [
    //     {
    //       key: Eligibility.AGE,
    //       compareOperator: 'greater_than',
    //       value: '18',
    //     },
    //     {
    //       key: Eligibility.AGE,
    //       compareOperator: 'less_than',
    //       value: '18',
    //     },
    //     {
    //       key: Eligibility.AGE,
    //       compareOperator: 'equals',
    //       value: '15',
    //     },
    //   ],
    //   content: '',
    // };

    // if (this.eligibilityInfo.gender?.items?.length === 1) {
    //   this.eligibilityInfo.gender.items.push({
    //     key: Eligibility.GENDER,
    //     compareOperator: 'equals',
    //     value: 'transgender',
    //   });
    //   this.eligibilityInfo.gender.items.push({
    //     key: Eligibility.GENDER,
    //     compareOperator: 'equals',
    //     value: 'male',
    //   });
    // }

    if (this.eligibilityInfo.age?.items?.length === 3) {
      const greaterCondAge = this.eligibilityInfo?.age?.items?.find(
        (e) => e?.compareOperator === 'greater_than',
      );
      const lesserCondAge = this.eligibilityInfo?.age?.items?.find(
        (e) => e?.compareOperator === 'less_than',
      );
      const equalsAge = this.eligibilityInfo?.age?.items?.find(
        (e) => e?.compareOperator === 'equals',
      );

      // If all three conditions are present
      if (greaterCondAge && lesserCondAge && equalsAge) {
        // Determine the appropriate range based on greater and lesser condition values
        if (greaterCondAge?.value > lesserCondAge?.value) {
          if (
            equalsAge?.value <= lesserCondAge?.value ||
            equalsAge?.value >= greaterCondAge?.value
          ) {
            this.eligibilityInfo.age.content = `${this.translateService.instant('GLOBAL.UNDER')} ${lesserCondAge?.value} or ${greaterCondAge?.value} ${this.translateService.instant(
              'GLOBAL.ABOVE',
            )}`;
          } else {
            this.eligibilityInfo.age.content = `${this.translateService.instant('GLOBAL.EQUALS', { value: equalsAge?.value })} or ${this.translateService.instant('GLOBAL.UNDER')} ${lesserCondAge?.value} or ${greaterCondAge?.value} ${this.translateService.instant(
              'GLOBAL.ABOVE',
            )}`;
          }
        } else {
          if (
            equalsAge?.value >= greaterCondAge?.value &&
            equalsAge?.value <= lesserCondAge?.value
          ) {
            this.eligibilityInfo.age.content = `${greaterCondAge?.value} to ${lesserCondAge?.value}`;
          } else {
            this.eligibilityInfo.age.content = `${this.translateService.instant('GLOBAL.EQUALS', { value: equalsAge?.value })} or ${greaterCondAge?.value} to ${lesserCondAge?.value}`;
          }
        }
      }
    } else if (this.eligibilityInfo.age?.items?.length === 2) {
      const greaterCondAge = this.eligibilityInfo?.age?.items?.find(
        (e) => e.compareOperator === 'greater_than',
      );
      const lesserCondAge = this.eligibilityInfo?.age?.items?.find(
        (e) => e.compareOperator === 'less_than',
      );
      const equalsAge = this.eligibilityInfo?.age?.items?.find(
        (e) => e.compareOperator === 'equals',
      );
      const notEqualsAge = this.eligibilityInfo?.age?.items?.find(
        (e) => e.compareOperator === 'not_equals',
      );
      if (greaterCondAge && lesserCondAge) {
        // this.eligibilityInfo.age.content = ` ${
        //   greaterCondAge.value
        // } ${this.translateService.instant('GLOBAL.TO')} ${lesserCondAge.value}`;
        if (greaterCondAge?.value > lesserCondAge?.value) {
          this.eligibilityInfo.age.content = `${this.translateService.instant(
            'GLOBAL.UNDER',
          )} ${lesserCondAge?.value} or ${greaterCondAge?.value} ${this.translateService.instant(
            'GLOBAL.ABOVE',
          )}`;
        } else if (greaterCondAge?.value < lesserCondAge?.value) {
          this.eligibilityInfo.age.content = `${greaterCondAge?.value} to ${lesserCondAge?.value}`;
        }
      } else if (notEqualsAge && equalsAge) {
        this.displayAge = true;
        this.eligibilityInfo.age.content = ` = ${equalsAge?.value}`;
      } else if (
        greaterCondAge &&
        equalsAge &&
        greaterCondAge?.value === equalsAge?.value
      ) {
        this.eligibilityInfo.age.content = ` ${greaterCondAge?.value} ${this.translateService.instant(
          'GLOBAL.ABOVE',
        )}`;
      } else if (
        lesserCondAge &&
        equalsAge &&
        lesserCondAge?.value === equalsAge?.value
      ) {
        // this.eligibilityInfo.age.content = ` <= ${lesserCondAge.value}`;
        this.eligibilityInfo.age.content = `${this.translateService.instant(
          'GLOBAL.UNDER',
        )} ${lesserCondAge?.value}`;
      } else if (lesserCondAge && equalsAge) {
        if (equalsAge?.value > lesserCondAge?.value) {
          this.eligibilityInfo.age.content = `${this.translateService.instant('GLOBAL.EQUALS', { value: equalsAge?.value })} or ${this.translateService.instant(
            'GLOBAL.UNDER',
          )} ${lesserCondAge?.value}`;
        } else {
          this.eligibilityInfo.age.content = `${this.translateService.instant(
            'GLOBAL.UNDER',
          )} ${lesserCondAge?.value}`;
        }
      } else if (greaterCondAge && equalsAge) {
        if (equalsAge?.value < greaterCondAge?.value) {
          this.eligibilityInfo.age.content = `${this.translateService.instant('GLOBAL.EQUALS', { value: equalsAge?.value })} or ${greaterCondAge?.value} ${this.translateService.instant(
            'GLOBAL.ABOVE',
          )}`;
        } else {
          this.eligibilityInfo.age.content = `${greaterCondAge?.value} ${this.translateService.instant(
            'GLOBAL.ABOVE',
          )}`;
        }
      } else {
        this.eligibilityInfo.age.content = ` ${lesserCondAge ? ' <= ' : ''} ${
          greaterCondAge ? greaterCondAge?.value : lesserCondAge?.value
        }${
          greaterCondAge ? this.translateService.instant('GLOBAL.ABOVE') : ''
        }`;
      }
    } else if (this.eligibilityInfo.age?.items?.length === 1) {
      if (
        this.eligibilityInfo.age?.items[0]?.compareOperator === 'greater_than'
      ) {
        this.eligibilityInfo.age.content = ` ${this.eligibilityInfo.age?.items[0]?.value} ${this.translateService.instant(
          'GLOBAL.ABOVE',
        )}`;
      } else if (
        this.eligibilityInfo.age?.items[0]?.compareOperator === 'less_than'
      ) {
        this.eligibilityInfo.age.content = `${this.translateService.instant(
          'GLOBAL.UNDER',
        )} ${this.eligibilityInfo.age?.items[0]?.value}`;
      } else if (
        this.eligibilityInfo.age?.items[0]?.compareOperator === 'equals'
      ) {
        // this.eligibilityInfo.age.content = ` ${
        //   this.eligibilityInfo.age?.items[0].value
        // } ${this.translateService.instant('GLOBAL.TO')} ${
        //   Number(this.eligibilityInfo.age?.items[0].value) + 1
        // }`;
        this.displayAge = true;
        this.eligibilityInfo.age.content = `${this.translateService.instant(
          'GLOBAL.EQUALS_TO',
          {
            value: this.eligibilityInfo.age?.items[0]?.value,
          },
        )}`;
      }
    } else if (this.eligibilityInfo.age?.items?.length > 1) {
      this.eligibilityInfo.age.content = ` ${this.eligibilityInfo?.age?.items
        ?.map((e, i) => {
          let compareOperator = '';
          switch (e.compareOperator) {
            case 'greater_than':
              compareOperator = '>';
              break;

            case 'less_than':
              compareOperator = '<';
              break;

            case 'equals':
              compareOperator = '=';
              break;

            default:
              return '';
          }
          if (i > 0 && i !== this.eligibilityInfo?.age?.items?.length - 1) {
            return `, ${compareOperator} ${e?.value}`;
          } else if (
            i > 0 &&
            i === this.eligibilityInfo?.age?.items?.length - 1
          ) {
            return ` & ${compareOperator} ${e?.value}`;
          } else {
            return `${compareOperator} ${e?.value}`;
          }
        })
        ?.join('')}`;
    }

    if (this.eligibilityInfo.gender?.items?.length === 1) {
      this.displayFor = true;
      this.eligibilityInfo.gender.content = ` ${
        this.eligibilityInfo.gender.items[0].value
      } ${this.translateService.instant('GLOBAL.ONLY')}`;
    } else if (this.eligibilityInfo.gender?.items?.length > 1) {
      this.displayFor = true;
      this.eligibilityInfo.gender.content = ` ${this.eligibilityInfo.gender.items
        .map((e, i) => {
          if (i > 0 && i !== this.eligibilityInfo.gender.items.length - 1) {
            return `, ${e.value}`;
          } else if (
            i > 0 &&
            i === this.eligibilityInfo.gender.items.length - 1
          ) {
            return ` & ${e.value}`;
          } else {
            return e.value;
          }
        })
        .join('')}`;
    }

    this.eligibilityTypes.forEach((e) => {
      if (e !== Eligibility.AGE && e !== Eligibility.GENDER) {
        (this.eligibilityInfo[e] as CriteriaInfo).content = ` ${(
          this.eligibilityInfo[e] as CriteriaInfo
        ).items
          .map((element, i) => {
            let compareOperator = '';
            switch (element.compareOperator) {
              case 'greater_than':
                compareOperator = '>';
                break;

              case 'less_than':
                compareOperator = '<';
                break;

              case 'equals':
                compareOperator = '=';
                break;

              default:
                return '';
            }
            if (
              i > 0 &&
              i !== (this.eligibilityInfo[e] as CriteriaInfo).items.length - 1
            ) {
              return `, ${compareOperator} ${element.value}`;
            } else if (
              i > 0 &&
              i === (this.eligibilityInfo[e] as CriteriaInfo).items.length - 1
            ) {
              return ` & ${compareOperator} ${element.value}`;
            } else {
              return `${compareOperator} ${element.value}`;
            }
          })
          .join('')}`;
      }
    });
    if (
      this.eligibilityInfo &&
      (this.eligibilityInfo?.age || this.eligibilityInfo?.gender)
    ) {
      if (changes.eligibilityCriteria.currentValue.length === 1) {
        if (changes.eligibilityCriteria.currentValue[0].key === 'age') {
          this.displayFor = false;
          this.eligibilityInfo.gender = this.eligibilityInfo.gender || {
            content: '',
          };
          this.eligibilityInfo.gender.content = '';
        } else {
          this.displayAge = false;
          this.eligibilityInfo.age = this.eligibilityInfo.age || {
            content: '',
          };
          this.eligibilityInfo.age.content = '';
        }
      }
      this.eligibilityInfo.age.items = [];
      if (this.eligibilityInfo.gender?.items?.length == 0) {
        this.eligibilityInfo.gender.content = '';
        this.displayFor = false;
      }
      this.eligibilityInfo.gender.items = [];
    }
  }

  toPascalCase(input: string) {
    return input.charAt(0).toUpperCase() + input.slice(1).toLowerCase();
  }
}
