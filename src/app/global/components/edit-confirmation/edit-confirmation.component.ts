import { Component, Inject } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';

@Component({
  selector: 'app-edit-confirmation',
  templateUrl: './edit-confirmation.component.html',
  styleUrls: ['./edit-confirmation.component.scss'],
})
export class EditConfirmationComponent {
  constructor(
    private dialogRef: MatDialogRef<EditConfirmationComponent>,
    @Inject(MAT_DIALOG_DATA) public data: string,
  ) {}

  dialogClose(status: boolean): void {
    this.dialogRef.close(status);
  }

  dialogOpen(status: boolean) {
    this.dialogRef.close(status);
  }
}
