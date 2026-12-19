import { Component, OnDestroy, ViewChild } from '@angular/core';
import { PasswordFormContext } from '../../models/change-password-constants';
import { MatDialogRef } from '@angular/material/dialog';
import { ChangePasswordComponent } from '../change-password/change-password.component';
import { CommonModule } from '@angular/common';
import { SharedModule } from 'src/app/shared/shared.module';
import { SubscriptionBase } from 'src/app/global/utils/subscription-base';

@Component({
  selector: 'app-password-dialog',
  standalone: true,
  imports: [CommonModule, SharedModule, ChangePasswordComponent],
  templateUrl: './password-dialog.component.html',
  styleUrls: ['./password-dialog.component.scss'],
})
export class PasswordDialogComponent
  extends SubscriptionBase
  implements OnDestroy
{
  public pageContext = PasswordFormContext;

  @ViewChild(ChangePasswordComponent)
  changePasswordComponent!: ChangePasswordComponent;

  constructor(private dialogRef: MatDialogRef<PasswordDialogComponent>) {
    super();
  }

  ngAfterViewInit(): void {
    this.dataSubs.push(
      this.changePasswordComponent.closeDialog.subscribe(() => {
        this.dialogRef.close();
      }),
    );
  }

  ngOnDestroy(): void {
    this.clearDataSubs();
  }
}
