import { Component, OnDestroy } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { ActivatedRoute, Router } from '@angular/router';
import { TranslateService } from '@ngx-translate/core';
import { SubscriptionBase } from 'src/app/global/utils/subscription-base';
import { Term } from '../../models/term.model';
import { BatchFormComponent } from 'src/app/batch/components/batch-form/batch-form.component';
import { BatchService } from 'src/app/batch/data-providers/batch.service';
import { Subscription } from 'rxjs';
import { Permission } from 'src/app/global/models/permission';
import { BatchPermission } from 'src/app/global/constants/permission-constant';
import { AuthenticationService } from 'src/app/core/services/authentication.service';
import { User } from 'src/app/user/models/eligible-user';
import { EmployeeRole } from 'src/app/employee/models/employee-constant';

@Component({
  selector: 'app-term-view-dialog',
  templateUrl: './term-view-dialog.component.html',
  styleUrls: ['./term-view-dialog.component.scss'],
})
export class TermViewDialogComponent
  extends SubscriptionBase
  implements OnDestroy
{
  public termId?: number;

  public termDetails?: Term;

  public isContent: boolean = true;

  public loader: boolean = false;

  public queryParamSubscription!: Subscription;

  public permission!: Permission;

  public batchPermission = BatchPermission;

  public user?: User;

  public employeeRole = EmployeeRole;

  constructor(
    private readonly translate: TranslateService,
    private readonly dialog: MatDialog,
    private activatedRoute: ActivatedRoute,
    private router: Router,
    private route: ActivatedRoute,
    private readonly batchService: BatchService,
    private authenticationService: AuthenticationService, // @Inject(MAT_DIALOG_DATA) public readonly data: Term,
  ) {
    super();
  }

  ngOnInit() {
    this.getUserDetails();
    this.dataSubs.push(
      this.activatedRoute.params.subscribe((params) => {
        this.termId = params.termId;
      }),
    );
  }

  getUserDetails() {
    this.authenticationService
      .getUserDetails()
      .then((res) => {
        if (res.success && res.user) {
          this.user = res.user;
        }
      })
      .catch(() => {});
  }

  public addClass(): void {
    this.dataSubs.push(
      this.dialog
        .open(BatchFormComponent, {
          width: '900px',
          panelClass: ['fullscreenpopup'],
          disableClose: true,
          data: {
            data: this.termDetails,
          },
        })
        .afterClosed()
        .subscribe((value) => {
          if (value) {
            this.batchService.triggerDialogClosed();
          }
        }),
    );
  }

  // public cancelTerm(): void {
  //   const warningIcon = true;
  //   const data:Confirmation = {
  //     title: this.translate.instant('BATCHES.CANCEL_TITLE'),
  //     acceptLabel: this.translate.instant('BATCHES.CANCEL_ACCEPT_LABEL'),
  //     rejectLabel: this.translate.instant('BATCHES.CANCEL_REJECT_LABEL'),
  //     warningIcon,
  //   };
  //   this.dialog
  //     .open(ConfirmationDialogComponent, {
  //       width: '400px',
  //       data: data,
  //     })
  //     .afterClosed()
  //     .subscribe((data) => {
  //       if (data) {
  //         this.dialog.open(CancelTermComponent, {
  //           width: '500px',
  //           data: this.data,
  //           disableClose: true,
  //         });
  //         // this.getBatchesList(1);
  //       }
  //     });
  // }

  public redirectTermList(): void {
    this.dataSubs.push(
      this.route.queryParamMap.subscribe((params) => {
        const year = params.get('year');
        this.router.navigate(['/terms'], {
          queryParams: { year: year },
          queryParamsHandling: 'merge',
        });
      }),
    );
  }

  public get checkDate() {
    if (this.termDetails?.startDate && this.termDetails?.endDate) {
      const result =
        new Date(this.termDetails?.startDate).getMonth() ===
        new Date(this.termDetails?.endDate).getMonth()
          ? false
          : true;
      return result;
    }

    return false;
  }

  ngOnDestroy(): void {
    this.clearDataSubs();
  }
}
