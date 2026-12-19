import { Injectable } from '@angular/core';
import { Adapter } from '../utils/adapter';

export class Notification {
  id!: number;

  content?: string;

  ctaLink?: string;

  ctaText?: string;

  createdAt?: Date;

  read?: boolean;
}

@Injectable({
  providedIn: 'root',
})
export class NotificationAdapter implements Adapter<Notification> {
  adapt(data: any): Notification {
    const notification = new Notification();
    try {
      notification.id = data.id;
      notification.content = data.content;
      notification.ctaLink = data.ctaLink;
      notification.ctaText = data.ctaText;
      notification.read = data.read;
      notification.createdAt = data.createdAt
        ? new Date(data.createdAt)
        : undefined;
    } catch (e) {
      console.log(e);
    }
    return notification;
  }
}
