import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TranslateModule } from '@ngx-translate/core';
import { Notification } from '../../models/notification';
import { TimeAgoPipe } from '../../pipes/custom-date-pipe/time-ago.pipe';

@Component({
  selector: 'app-notification',
  standalone: true,
  imports: [CommonModule, TranslateModule, TimeAgoPipe],
  templateUrl: './notification.component.html',
  styleUrls: ['./notification.component.scss'],
})
export class NotificationComponent {
  @Input() notification!: Notification;
}
