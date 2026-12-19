import { Component, OnDestroy, OnInit } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { CreateSpecialDayComponent } from '../create-special-day/create-special-day.component';
import { CommonService } from 'src/app/shared/data-providers/common.service';
import {
  SpecialDaysResponse,
  SpecialDayService,
} from '../../data-providers/special-days.service';
import {
  FormStatus,
  SpecialDayStatus,
} from '../../models/special-day.constant';
import { SpecialDay } from '../../models/special-day.model';
import { MatTableDataSource } from '@angular/material/table';
import { SubscriptionBase } from 'src/app/global/utils/subscription-base';
import { Permission } from 'src/app/global/models/permission';
import { BatchPermission } from 'src/app/global/constants/permission-constant';

@Component({
  selector: 'app-special-days-list',
  templateUrl: './special-days-list.component.html',
  styleUrls: ['./special-days-list.component.scss'],
})
export class SpecialDaysListComponent
  extends SubscriptionBase
  implements OnInit, OnDestroy
{
  public specialDaysLoading?: boolean = false;

  public specialDayStatus = SpecialDayStatus;

  public showError?: boolean;

  public errorMessage: string = '';

  public dataSource: MatTableDataSource<SpecialDay> =
    new MatTableDataSource<SpecialDay>([]);

  public permission!: Permission;

  public batchPermission = BatchPermission;

  public validSpecialDay = new Date();

  constructor(
    private dialog: MatDialog,
    private readonly commonService: CommonService,
    private specialDayService: SpecialDayService,
  ) {
    super();
    this.setPageTitle();
  }

  displayedColumns: string[] = [
    'title',
    'startdate',
    'enddate',
    'holidaytype',
    'source',
    'status',
    'actions',
  ];

  ngOnInit(): void {
    this.getSpecialDaysList();
    this.getAdminPermission();
  }

  private getAdminPermission() {
    this.dataSubs.push(
      this.commonService.getPermissions().subscribe((res) => {
        if (res?.success && res?.responseData) {
          this.permission = res.responseData;
          const requiredPermissions = [
            'adminUpdateSpecialDayTitle',
            'adminDisableSpecialDayStatus',
            'adminEnableSpecialDayStatus',
          ];
          const hasRequiredPermission = requiredPermissions.some((permission) =>
            this.permission.actions.batch.includes(permission),
          );
          if (!hasRequiredPermission) {
            this.displayedColumns = this.displayedColumns.filter(
              (item: string) => item !== 'actions',
            );
          }
        }
      }),
    );
  }

  public createSpecialDay() {
    this.dialog
      .open(CreateSpecialDayComponent, {
        width: '600px',
        panelClass: ['custommodal', 'createSpecialDayPopup'],
        disableClose: true,
        data: {
          specialDayId: '',
          formStatus: FormStatus.CREATE,
        },
      })
      .afterClosed()
      .subscribe((data: boolean) => {
        if (data) {
          this.getSpecialDaysList();
        }
      });
  }

  public setPageTitle(): void {
    let title = 'Special days';
    this.commonService.updateHeader({ title: title });
  }

  public getSpecialDaysList(): void {
    this.specialDaysLoading = true;
    this.dataSubs.push(
      this.specialDayService
        .getSpecialDays()
        .subscribe((res: SpecialDaysResponse) => {
          if (res.success && res.specialDays) {
            this.showError = false;

            this.dataSource.data = res.specialDays;
          } else {
            this.showError = true;
            this.errorMessage = '';
            this.dataSource.data = [];
          }
          this.specialDaysLoading = false;
        }),
    );
  }

  public changeStatus(status: string, id: string) {
    this.specialDaysLoading = true;
    if (status === SpecialDayStatus.ACTIVE) {
      this.dataSubs.push(
        this.specialDayService.changeStatus(id, 'disable').subscribe({
          next: () => {
            this.getSpecialDaysList();
          },
        }),
      );
    } else {
      this.dataSubs.push(
        this.specialDayService.changeStatus(id, 'enable').subscribe({
          next: () => {
            this.getSpecialDaysList();
          },
        }),
      );
    }
    this.specialDaysLoading = false;
  }

  public applyFilter(event: Event) {
    const filterValue = (event.target as HTMLInputElement).value
      .trim()
      .toLowerCase();
    if (this.dataSource) {
      this.dataSource.filterPredicate = (data: SpecialDay, filter: string) => {
        const searchFields = [data.title];
        return searchFields.some(
          (column) => column && column.toLowerCase().includes(filter),
        );
      };
      this.dataSource.filter = filterValue;
    }
  }

  public updateSpecialDay(id: string) {
    this.dialog
      .open(CreateSpecialDayComponent, {
        width: '500px',
        panelClass: ['custommodal', 'createSpecialDayPopup'],

        disableClose: true,
        data: {
          specialDayId: id,
          formStatus: FormStatus.UPDATE,
        },
      })
      .afterClosed()
      .subscribe((data: boolean) => {
        if (data) {
          this.getSpecialDaysList();
        }
      });
  }

  public specialDayValid(date: string) {
    return new Date() <= new Date(date);
  }

  ngOnDestroy(): void {
    this.clearDataSubs();
  }
}
