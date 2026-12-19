import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { NotificationListComponent } from '../notification-list/notification-list.component';
import { CommonService } from 'src/app/shared/data-providers/common.service';

@Component({
  selector: 'app-view-all-notifications',
  standalone: true,
  imports: [CommonModule, TranslateModule, NotificationListComponent],
  templateUrl: './view-all-notifications.component.html',
  styleUrls: ['./view-all-notifications.component.scss'],
})
export class ViewAllNotificationsComponent {
  constructor(
    private readonly commonService: CommonService,
    private readonly translate: TranslateService,
  ) {}

  ngOnInit() {
    document.body.style.backgroundColor = 'var(--color8)';
    this.setPageTitle();
  }

  public setPageTitle(): void {
    let title = this.translate.instant('HEADER.NOTIFICATIONS');
    this.commonService.updateHeader({ title: title });
  }

  ngOnDestroy(): void {
    document.body.style.backgroundColor = 'var(--color1)';
  }
}
