import { Component, EventEmitter, Input, Output } from '@angular/core';
import { ClassService, OrderResponse } from '../../services/class.service';
import { InvoiceSummary } from 'src/app/global/models/invoice-summary';
import { MatTableDataSource } from '@angular/material/table';
import { Items, ItemTypeEnum } from 'src/app/global/models/invoice-item';
import { MatDialog } from '@angular/material/dialog';
import { StudentEnrollmentDetailsComponent } from '../student-enrollment-details/student-enrollment-details.component';
import { MatSnackBar } from '@angular/material/snack-bar';
import { TranslateService } from '@ngx-translate/core';
import { SubscriptionBase } from 'src/app/global/utils/subscription-base';

@Component({
  selector: 'app-student-orders',
  templateUrl: './student-orders.component.html',
  styleUrls: ['./student-orders.component.scss'],
})
export class StudentOrdersComponent extends SubscriptionBase {
  @Input({ required: true }) impersonationId!: string;

  @Input({ required: true }) selectedTab!: number;

  @Output() loader = new EventEmitter<boolean>();

  public orderLoader!: boolean;

  public orders!: InvoiceSummary[];

  public dataSource = new MatTableDataSource<InvoiceSummary>();

  public batchDetail?: Items;

  public noEnrollments: boolean = false;

  displayedColumns: string[] = [
    'orderId',
    'enrolledBatches',
    'planOpted',
    'enrolledBy',
    'enrolledDate',
    'amount',
  ];

  constructor(
    private readonly classService: ClassService,
    private readonly dialog: MatDialog,
    private readonly snackBar: MatSnackBar,
    private readonly translate: TranslateService,
  ) {
    super();
  }

  ngOnChanges(): void {
    if (this.selectedTab && this.selectedTab === 3 && this.impersonationId) {
      this.getStudentOrders(this.impersonationId);
    }
  }

  public displayBatchTitle(items: Items[]): string {
    const filteredItems = items.find((item) => item.default === true);
    if (filteredItems?.title) {
      return `${filteredItems?.title} ${this.getPlanBatchesCount(items)}`;
    } else {
      return '-';
    }
  }

  public displayPlanTitle(items: Items[]): string {
    const filteredItems = items.find((item) => item.default === true);
    if (filteredItems && filteredItems.plan && filteredItems.plan.title) {
      return filteredItems.plan.title;
    }
    return '-';
  }

  public getPlanBatchesCount(items: Items[]): string {
    const filteredItems = items.filter(
      (item) => item.default === false && item.itemType === ItemTypeEnum.BATCH,
    );
    if (filteredItems.length) {
      return `(${filteredItems.length} ${this.translate.instant('CLASSES.MORE_CLASS')})`;
    }
    return '';
  }

  public openEnrollmentDetailsPopup(id: string) {
    this.dialog.open(StudentEnrollmentDetailsComponent, {
      width: '750px',
      panelClass: ['custommodal', 'tabsmodal', 'invoiceDetailsmodal'],
      disableClose: true,
      data: id,
    });
  }

  private getStudentOrders(impersonationId: string) {
    this.orderLoader = true;
    this.loader.emit(true);
    this.dataSubs.push(
      this.classService
        .getStudentOrders(impersonationId)
        .subscribe((response: OrderResponse) => {
          if (response?.success) {
            if (response?.responseData) {
              this.dataSource = new MatTableDataSource<InvoiceSummary>(
                response?.responseData,
              );
              this.orders = response?.responseData;
            } else {
              this.noEnrollments = true;
            }
          } else {
            this.snackBar.open(
              this.translate.instant('GLOBAL.ERROR'),
              this.translate.instant('GLOBAL.ok'),
              {
                duration: 5000,
              },
            );
          }
          this.orderLoader = false;

          this.loader.emit(false);
        }),
    );
  }

  ngOnDestroy() {
    this.clearDataSubs();
  }
}
