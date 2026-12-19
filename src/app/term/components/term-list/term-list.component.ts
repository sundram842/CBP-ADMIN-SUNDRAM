import { Component, OnDestroy } from '@angular/core';
import { MatTableDataSource } from '@angular/material/table';
import { CommonService } from 'src/app/shared/data-providers/common.service';
import {
  TermListResponse,
  TermService,
} from '../../data-providers/term.service';
import { Term } from '../../models/term.model';
import { TranslateService } from '@ngx-translate/core';
import { MatDialog } from '@angular/material/dialog';
import { CalendarView } from 'angular-calendar';
import { SelectView } from '../../models/constants';
import { TermFormDialogComponent } from 'src/app/term/components/term-form-dialog/term-form-dialog.component';
import { ActivatedRoute, Router } from '@angular/router';
import { SubscriptionBase } from 'src/app/global/utils/subscription-base';
import { Permission } from 'src/app/global/models/permission';
import { TermPermission } from 'src/app/global/constants/permission-constant';
import { AuthenticationService } from 'src/app/core/services/authentication.service';
import { User } from 'src/app/user/models/eligible-user';
import { EmployeeRole } from 'src/app/employee/models/employee-constant';

@Component({
  selector: 'app-term-list',
  templateUrl: './term-list.component.html',
  styleUrls: ['./term-list.component.scss'],
})
export class TermListComponent extends SubscriptionBase implements OnDestroy {
  public termView = SelectView;

  public showError?: boolean;

  public errorMessage?: string;

  public termsLoading?: boolean = false;

  public selectedView: string = SelectView.LIST_VIEW;

  public view: CalendarView = CalendarView.Month;

  public activeDayIsOpen: boolean = true;

  public viewDate: Date = new Date();

  public user!: User;

  public displayedColumns = [
    'code',
    'title',
    'dates',
    // 'endDate',
    // 'location',
    'runningStatus',
    // 'recurringStatus',
    'classes',
  ];

  public dataSource!: MatTableDataSource<Term>;

  public terms!: Term[];

  public permission!: Permission;

  public termPermission = TermPermission;

  public employeeRole = EmployeeRole;

  public previousDate: boolean = true;

  constructor(
    private readonly commonService: CommonService,
    private readonly termService: TermService,
    public readonly dialog: MatDialog,
    private readonly translate: TranslateService,
    private router: Router,
    private activatedRoute: ActivatedRoute,
    private authenticationService: AuthenticationService,
  ) {
    super();
    this.setPageTitle();
    this.routeSubscription();
  }

  public ngOnInit(): void {
    this.termsLoading = true;
    setTimeout(() => {
      this.updateRoute();
      this.getUserDetails();
    }, 1500);
    this.getAdminPermission();
  }

  private getAdminPermission() {
    this.dataSubs.push(
      this.commonService.getPermissions().subscribe((res) => {
        if (res?.success && res?.responseData) {
          this.permission = res.responseData;
        }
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

  public setPageTitle(): void {
    const title = this.translate.instant('BATCHES.TERMS');
    this.commonService.updateHeader({ title: title });
  }

  public getTerms(date: Date): void {
    this.termsLoading = true;
    this.dataSubs.push(
      this.termService.getTerms(date).subscribe((res: TermListResponse) => {
        if (res.success && res.terms) {
          this.showError = false;
          this.terms = res.terms;
          this.dataSource = new MatTableDataSource(res.terms);
        } else {
          this.terms = [];
          this.showError = true;
          this.errorMessage = '';
        }
        this.termsLoading = false;
      }),
    );
  }

  public addBatch(): void {
    this.dataSubs.push(
      this.dialog
        .open(TermFormDialogComponent, {
          width: '800px',
          panelClass: ['fullscreenpopup'],
          disableClose: true,
          data: true,
        })
        .afterClosed()
        .subscribe((isTermsCreated: boolean) => {
          if (isTermsCreated) {
            this.getTerms(this.viewDate);
          }
        }),
    );
  }

  public openTermDetail(term: Term): void {
    this.router.navigate(['/terms', term.id], {
      queryParams: { year: this.viewDate.getFullYear() },
      queryParamsHandling: 'merge',
    });
  }

  public closeOpenMonthViewDay(): void {
    this.activeDayIsOpen = false;
  }

  public setView(view: CalendarView): void {
    this.view = view;
  }

  ngOnDestroy(): void {
    this.clearDataSubs();
  }

  previousYear(): void {
    this.viewDate = new Date(
      this.viewDate.setFullYear(this.viewDate.getFullYear() - 1),
    );
    this.updateRoute();
  }

  nextYear(): void {
    this.viewDate = new Date(
      this.viewDate.setFullYear(this.viewDate.getFullYear() + 1),
    );
    this.updateRoute();
  }

  public updateRoute(): void {
    this.router.navigate([], {
      queryParams: {
        year: this.viewDate.getFullYear(),
      },
      replaceUrl: true,
    });
  }

  routeSubscription(): void {
    this.activatedRoute.queryParams.subscribe((params) => {
      this.viewDate = params.year
        ? new Date(this.viewDate.setFullYear(Number(params.year)))
        : new Date();
      if (params.year) {
        this.getTerms(this.viewDate);
      }
    });
  }

  getDate(): boolean {
    return this.viewDate.getFullYear() >= new Date().getFullYear();
  }
}
