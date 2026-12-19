import {
  Component,
  ElementRef,
  Input,
  OnDestroy,
  OnInit,
  ViewChild,
} from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import {
  GetEligibleUsersData,
  GetUserProfileData,
  StudentSelectionService,
} from '../../data-providers/student-selection.service';
import { UserEligibility } from '../../models/eligible-user';
import { Router } from '@angular/router';
import {
  BatchResponse,
  BatchService,
} from 'src/app/batch/data-providers/batch.service';
import { Batch } from 'src/app/batch/models/batch';
import { SessionService } from 'src/app/global/services/session-service/session.service';
import { StudentSelectionCardComponent } from '../student-selection-card/student-selection-card.component';
import { WaitlistPopupComponent } from '../waitlist-popup/waitlist-popup.component';
import { MatSnackBar } from '@angular/material/snack-bar';
import { TranslateService } from '@ngx-translate/core';
import { AddMemberComponent } from '../add-member/add-member.component';
import { EnrollStudentComponent } from '../enroll-student/enroll-student.component';
import { SubscriptionBase } from 'src/app/global/utils/subscription-base';

@Component({
  selector: 'app-student-selection',
  templateUrl: './student-selection.component.html',
  styleUrls: ['./student-selection.component.scss'],
})
export class StudentSelectionComponent
  extends SubscriptionBase
  implements OnDestroy, OnInit
{
  @ViewChild(StudentSelectionCardComponent)
  studentSelectionCardComponent?: StudentSelectionCardComponent;

  public eligibleUsers?: UserEligibility[];

  public eligibleUsersLoader?: boolean;

  public showError?: boolean;

  public errorMessage?: string;

  public batch?: Batch;

  public isDisabledButton: boolean = true;

  private studentId?: string;

  public latestSelectedId?: string;

  public planId!: string;

  public selectedUser?: UserEligibility | undefined | null;

  @Input({ required: false }) includedUserIds?: number[];

  @Input({ required: false }) excludedUserIds?: number[];

  constructor(
    private el: ElementRef,
    private dialog: MatDialog,
    private studentSelectionService: StudentSelectionService,
    private readonly router: Router,
    private readonly batchService: BatchService,
    private readonly sessionService: SessionService,
    private readonly snackBar: MatSnackBar,
    private readonly translate: TranslateService,
  ) {
    super();
  }

  ngOnInit() {
    const batchId = this.sessionService.getBatchId();
    const plan = this.sessionService.getPlan();
    this.planId = plan ? JSON.parse(plan).id : '';
    if (batchId) {
      this.getBatchDetails(batchId);
      this.getEligibleusers(batchId);
    } else {
      const location = this.sessionService.getLocation();
      if (location) {
        this.router.navigate([`/classes/${location}`]);
      } else {
        this.router.navigate(['/locations']);
      }
    }
  }

  private getEligibleusers(batchId: string) {
    this.eligibleUsersLoader = true;
    const id = parseInt(batchId);
    this.dataSubs.push(
      this.studentSelectionService
        .getEligibleUsers(
          id,
          this.planId,
          this.includedUserIds,
          this.excludedUserIds,
        )
        .subscribe({
          next: (res: GetEligibleUsersData) => {
            if (res?.success && res?.user) {
              this.eligibleUsers = res?.user;
              this.showError = false;
            } else {
              this.showError = true;
              this.eligibleUsers = [];
              this.errorMessage = res.message;
            }
            this.eligibleUsersLoader = false;
          },
          error(err: any) {
            console.log(err);
          },
        }),
    );
  }

  private getBatchDetails(batchId: string): void {
    this.eligibleUsersLoader = true;
    const id = parseInt(batchId);
    this.dataSubs.push(
      this.batchService.getBatchDetails(id).subscribe({
        next: (res: BatchResponse) => {
          if (res.success && res.batch) {
            this.batch = res.batch;
            this.showError = false;
          } else {
            this.showError = true;
            this.errorMessage = res.message;
          }
          this.eligibleUsersLoader = false;
        },
        error(err) {
          console.log(err);
        },
      }),
    );
  }

  public navigateCarousel(direction: 'left' | 'right'): void {
    if (this.studentSelectionCardComponent) {
      this.studentSelectionCardComponent.navigateCarousel(direction);
    }
  }

  public selectedMember(event: UserEligibility) {
    if (!event?.eligible) {
      this.isDisabledButton = true;
    } else {
      this.isDisabledButton = !event;
      this.selectedUser = event;
    }
  }

  public ngOnDestroy() {
    this.clearDataSubs();
  }

  public getStudentId(event: string) {
    this.studentId = event;
    this.latestSelectedId = event;
  }

  public enroll() {
    if (this.studentId) {
      this.sessionService.setCustomer(this.studentId);
    }
    if (this.batch && this.batch.waitList) {
      this.joinWaitList();
    } else {
      // have to open popup for enroll student and followed by checkout page
      // this.router.navigate(['/checkout'])
      this.openEnrollStudentDailog();
    }
  }

  public navigate() {
    this.router.navigateByUrl('/checkout');
  }

  public getEnrollmentAnswers(): boolean {
    const data = this.sessionService.getEnrollData();
    if (data) {
      return true;
    } else {
      return false;
    }
  }

  private joinWaitList() {
    const batchId = this.sessionService.getBatchId();
    if (batchId && this.selectedUser?.id)
      this.dataSubs.push(
        this.studentSelectionService
          .joinWaitlist(batchId, this.selectedUser?.id)
          .subscribe((res: GetUserProfileData) => {
            if (res.success) {
              this.openWaitListDailog();
            } else {
              if (res?.message) {
                this.openSnackBar(
                  this.translate.instant(`STUDENT_SELECTION.${res.message}`),
                );
              }
            }
          }),
      );
  }

  private openEnrollStudentDailog() {
    this.dialog.open(EnrollStudentComponent, {
      width: '800px',
      panelClass: ['custommodal', 'waitlistpopup'],
      disableClose: true,
    });
  }

  private openWaitListDailog(): void {
    this.dataSubs.push(
      this.dialog
        .open(WaitlistPopupComponent, {
          width: '400px',
          panelClass: ['custommodal', 'waitlistpopup'],
          disableClose: true,
          data: {
            user: this.selectedUser,
            batch: this.batch,
          },
        })
        .afterClosed()
        .subscribe((data) => {
          if (data) {
            this.getEligibleusers(String(this.batch?.id));
            if (this.selectedUser) {
              this.selectedUser = null;
            }
            // this.isDisabledButton = true;
          }
        }),
    );
  }

  public openSnackBar(msg: string, duration: number = 5000) {
    if (msg)
      this.snackBar.open(msg, this.translate.instant('GLOBAL.OK'), {
        duration: duration,
      });
  }

  public backNavigation() {
    const slug = this.sessionService.getSlug();
    if (slug) {
      this.router.navigateByUrl('/classes/view/' + this.batch?.id);
    } else {
      this.router.navigateByUrl('/locations');
    }
  }

  public addStudent() {
    this.dataSubs.push(
      this.dialog
        .open(AddMemberComponent, {
          width: '650px',
          panelClass: ['fullscreenpopup', 'addStudentPopup'],
          disableClose: true,
          data: true,
        })
        .afterClosed()
        .subscribe((data) => {
          if (data) {
            const batchId = this.sessionService.getBatchId();
            if (batchId) {
              this.getEligibleusers(batchId);
            } else {
              const location = this.sessionService.getLocation();
              if (location) {
                this.router.navigate([`/classes/${location}`]);
              } else {
                this.router.navigate(['/locations']);
              }
            }
          }
        }),
    );
  }
}
