import { Component, Inject } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { WaitlistPopupData } from '../../models/change-password-constants';

@Component({
  selector: 'app-waitlist-popup',
  templateUrl: './waitlist-popup.component.html',
  styleUrls: ['./waitlist-popup.component.scss'],
})
export class WaitlistPopupComponent {
  constructor(
    public readonly dialogRef: MatDialogRef<WaitlistPopupComponent>,
    @Inject(MAT_DIALOG_DATA) public data: WaitlistPopupData,
  ) {}

  public closeDialog() {
    this.dialogRef.close(true);
  }
}
