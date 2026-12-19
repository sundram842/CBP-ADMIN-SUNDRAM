import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { NotificationComponent } from '../notification/notification.component';
import { NotificationService } from '../../services/notification/notification.service';
import { Notification } from '../../models/notification';
import { Router } from '@angular/router';
import { environment } from 'src/environments/environment';
import { SharedModule } from 'src/app/shared/shared.module';

@Component({
  selector: 'app-notification-list',
  standalone: true,
  imports: [CommonModule, NotificationComponent, SharedModule],
  templateUrl: './notification-list.component.html',
  styleUrls: ['./notification-list.component.scss'],
})
export class NotificationListComponent implements OnInit {
  public notifications!: Notification[];

  public notificationsLoading: boolean = false;

  public showError: boolean = false;

  public errorMessage?: string;

  constructor(
    private notificationService: NotificationService,
    private router: Router,
  ) {}

  ngOnInit(): void {
    this.getNotificationList();
  }

  getNotificationList(): void {
    this.notificationsLoading = true;
    this.notificationService
      .getNotificationList(environment.notificationCountLimit)
      .subscribe((response) => {
        if (response.success && response.notifications) {
          this.showError = false;
          this.notifications = response.notifications;
        } else {
          this.showError = true;
          this.errorMessage = response.message;
        }
        this.notificationsLoading = false;
      });
  }

  onNotificationClick(notification: Notification): void {
    if (notification.ctaLink) {
      this.router.navigateByUrl(notification.ctaLink);
    }
  }
}
