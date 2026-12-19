import { Component, EventEmitter, Input, Output } from '@angular/core';
import { SubscriptionBase } from 'src/app/global/utils/subscription-base';
import {
  ClassDetailResponse,
  ClassService,
} from '../../services/class.service';
import { Session } from '../../models/class.model';
import { MatSnackBar } from '@angular/material/snack-bar';
import { TranslateService } from '@ngx-translate/core';
import { CommonService } from 'src/app/shared/data-providers/common.service';

@Component({
  selector: 'app-class-view',
  templateUrl: './class-view.component.html',
  styleUrls: ['./class-view.component.scss'],
})
export class ClassViewComponent extends SubscriptionBase {
  @Input({ required: true }) public classId!: number;

  public loader?: boolean;

  public classDetails!: Session;

  @Output() details = new EventEmitter<Session>();

  constructor(
    private readonly classService: ClassService,
    private readonly snackBar: MatSnackBar,
    private translateService: TranslateService,
    private readonly commonService: CommonService,
  ) {
    super();
    this.setPageTitle();
  }

  ngOnInit(): void {
    this.getClassDetails();
    this.classService.dialogClose.subscribe(() => {
      this.getClassDetails();
    });
  }

  public setPageTitle(): void {
    let title = 'Batches';
    this.commonService.updateHeader({ title: title });
  }

  private getClassDetails(): void {
    this.loader = true;
    this.dataSubs.push(
      this.classService
        .getClassDetails(this.classId)
        .subscribe((response: ClassDetailResponse) => {
          if (response?.success && response?.session) {
            this.classDetails = response?.session;
            this.details.emit(this.classDetails);
          } else {
            this.showSnackbarMessage(response?.message ?? 'GLOBAL.ERROR');
          }
          this.loader = false;
        }),
    );
  }

  private showSnackbarMessage(msg: string, duration: number = 5000) {
    if (msg)
      this.snackBar.open(
        this.translateService.instant(msg),
        this.translateService.instant('GLOBAL.CLOSE'),
        {
          duration,
        },
      );
  }
}
