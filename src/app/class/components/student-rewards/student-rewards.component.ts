import {
  Component,
  EventEmitter,
  Input,
  OnDestroy,
  Output,
} from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { StudentRewardFormComponent } from '../student-reward-form/student-reward-form.component';
import {
  ClassService,
  RewardResponse,
  RewardTransactionResponse,
} from '../../services/class.service';
import { SubscriptionBase } from 'src/app/global/utils/subscription-base';
import { TranslateService } from '@ngx-translate/core';
import { Reward } from '../../models/student.model';
import { MatSnackBar } from '@angular/material/snack-bar';
import { RewardTransaction } from '../../models/rewards';
import { MatTableDataSource } from '@angular/material/table';
import { Permission } from 'src/app/global/models/permission';
import { RewardPermission } from 'src/app/global/constants/permission-constant';

export interface PeriodicElement {
  rewardtitle: string;
  dateandtime: string;
  earnedas: string;
  pointsandamount: string;
}
//   {
//     rewardtitle: 'for attending "Dance with me: final Saga"',
//     dateandtime: 'Jul 28, 2023 16:49',
//     earnedas: 'Referral',
//     pointsandamount: '+ 30 pts ($25.00)',
//   },
//   {
//     rewardtitle: 'for attending "Dance with me: final Saga"',
//     dateandtime: 'Jul 28, 2023 16:49',
//     earnedas: 'Referral',
//     pointsandamount: '+ 30 pts ($25.00)',
//   },
//   {
//     rewardtitle: 'for attending "Dance with me: final Saga"',
//     dateandtime: 'Jul 28, 2023 16:49',
//     earnedas: 'Referral',
//     pointsandamount: '+ 30 pts ($25.00)',
//   },
//   {
//     rewardtitle: 'for attending "Dance with me: final Saga"',
//     dateandtime: 'Jul 28, 2023 16:49',
//     earnedas: 'Referral',
//     pointsandamount: '+ 30 pts ($25.00)',
//   },
//   {
//     rewardtitle: 'for attending "Dance with me: final Saga"',
//     dateandtime: 'Jul 28, 2023 16:49',
//     earnedas: 'Referral',
//     pointsandamount: '+ 30 pts ($25.00)',
//   },
//   {
//     rewardtitle: 'for attending "Dance with me: final Saga"',
//     dateandtime: 'Jul 28, 2023 16:49',
//     earnedas: 'Referral',
//     pointsandamount: '+ 30 pts ($25.00)',
//   },
//   {
//     rewardtitle: 'for attending "Dance with me: final Saga"',
//     dateandtime: 'Jul 28, 2023 16:49',
//     earnedas: 'Referral',
//     pointsandamount: '+ 30 pts ($25.00)',
//   },
//   {
//     rewardtitle: 'for attending "Dance with me: final Saga"',
//     dateandtime: 'Jul 28, 2023 16:49',
//     earnedas: 'Referral',
//     pointsandamount: '+ 30 pts ($25.00)',
//   },
//   {
//     rewardtitle: 'for attending "Dance with me: final Saga"',
//     dateandtime: 'Jul 28, 2023 16:49',
//     earnedas: 'Referral',
//     pointsandamount: '+ 30 pts ($25.00)',
//   },
//   {
//     rewardtitle: 'for attending "Dance with me: final Saga"',
//     dateandtime: 'Jul 28, 2023 16:49',
//     earnedas: 'Referral',
//     pointsandamount: '+ 30 pts ($25.00)',
//   },
//   {
//     rewardtitle: 'for attending "Dance with me: final Saga"',
//     dateandtime: 'Jul 28, 2023 16:49',
//     earnedas: 'Referral',
//     pointsandamount: '+ 30 pts ($25.00)',
//   },
// ];

@Component({
  selector: 'app-student-rewards',
  templateUrl: './student-rewards.component.html',
  styleUrls: ['./student-rewards.component.scss'],
})
export class StudentRewardsComponent
  extends SubscriptionBase
  implements OnDestroy
{
  @Input({ required: true }) impersonationId!: string;

  @Input({ required: true }) studentDisplayName!: string;

  @Input({ required: true }) selectedTab!: number;

  public showError: boolean = false;

  public errorMessage?: string;

  public memberReward!: Reward;

  public rewardTransactions!: RewardTransaction[];

  public dataSource = new MatTableDataSource<RewardTransaction>();

  @Output() loader = new EventEmitter<boolean>();

  @Input() permission!: Permission;

  public rewardPermission = RewardPermission;

  public walletData = [
    { id: 1, status: 'Referral' },
    { id: 2, status: 'Admin' },
    { id: 3, status: 'Enrollment' },
    { id: 4, status: 'Referral' },
    { id: 5, status: 'Referral' },
  ];

  displayedColumns: string[] = [
    'rewardtitle',
    'dateandtime',
    'earnedas',
    'pointsandamount',
  ];

  constructor(
    private dialog: MatDialog,
    private readonly classService: ClassService,
    private translate: TranslateService,
    private snackBar: MatSnackBar,
  ) {
    super();
  }

  public ngOnChanges() {
    if (this.selectedTab === 2) {
      this.getMemberReward();
      this.getRewardTransactions();
    }
  }

  public addReward(): void {
    this.dialog
      .open(StudentRewardFormComponent, {
        width: '850px',
        panelClass: ['fullscreenpopup', 'addrewardpopup'],
        disableClose: true,
        data: {
          studentId: this.impersonationId,
          studentDisplayName: this.studentDisplayName,
        },
      })
      .afterClosed()
      .subscribe((data: boolean) => {
        if (data) {
          this.getMemberReward();
          this.getRewardTransactions();
        }
      });
  }

  public getMemberReward(): void {
    this.loader.emit(true);
    this.dataSubs.push(
      this.classService.getMemberRewards(this.impersonationId).subscribe({
        next: (res: RewardResponse) => {
          if (res?.success) {
            if (res?.responseData) {
              this.showError = false;
              this.memberReward = res?.responseData;
            }
          } else {
            this.showError = true;
            this.snackBar.open(
              this.translate.instant('GLOBAL.ERROR'),
              this.translate.instant('OK'),
              { duration: 5000 },
            );
            this.errorMessage = res.message;
          }
        },
        error(err) {
          console.log(err);
        },
      }),
    );
  }

  private getRewardTransactions() {
    this.loader.emit(true);
    this.dataSubs.push(
      this.classService.getRewardTransaction(this.impersonationId).subscribe({
        next: (res: RewardTransactionResponse) => {
          if (res?.success) {
            if (res?.responseData) {
              this.showError = false;
              this.dataSource = new MatTableDataSource<RewardTransaction>(
                res.responseData,
              );
              this.rewardTransactions = res?.responseData;
            }
          } else {
            this.showError = true;
            this.errorMessage = res.message;
          }
          this.loader.emit(false);
        },
        error(err) {
          console.log(err);
        },
      }),
    );
  }

  public translateText(earnedAs: string): string {
    return this.translate.instant(`REWARD.${earnedAs}`);
  }

  ngOnDestroy(): void {
    this.clearDataSubs();
  }
}
