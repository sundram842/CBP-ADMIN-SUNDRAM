import { Component } from '@angular/core';
import { MatDialogRef } from '@angular/material/dialog';
@Component({
  selector: 'app-enroll-class-popup',
  templateUrl: './enroll-class-popup.component.html',
  styleUrls: ['./enroll-class-popup.component.scss'],
})
export class EnrollClassPopupComponent {
  constructor(private matDialogRef: MatDialogRef<EnrollClassPopupComponent>) {}

  ngOninit() {}

  public onBoarding() {
    this.matDialogRef.close(true);
  }

  public skip() {
    this.matDialogRef.close();
  }
}
