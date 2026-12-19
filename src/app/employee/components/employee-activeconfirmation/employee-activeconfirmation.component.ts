import { Component, Inject } from '@angular/core';
import { Status } from '../../models/employee-constant';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
export interface EmployeeData {
  employeeDisplayName: string;
  employeeId: string;
  status: Status;
}

@Component({
  selector: 'app-employee-activeconfirmation',
  templateUrl: './employee-activeconfirmation.component.html',
  styleUrls: ['./employee-activeconfirmation.component.scss'],
})
export class EmployeeActiveconfirmationComponent {
  public employeeStatus = Status;

  constructor(
    @Inject(MAT_DIALOG_DATA) public employeeDetails: EmployeeData,
    private dialogRef: MatDialogRef<EmployeeActiveconfirmationComponent>,
  ) {}

  public dialogClose(status: boolean): void {
    this.dialogRef.close(status);
  }
}
