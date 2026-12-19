import { Component, Inject } from '@angular/core';
import {
  UntypedFormControl,
  UntypedFormGroup,
  Validators,
} from '@angular/forms';
import { MAT_DIALOG_DATA } from '@angular/material/dialog';
import { TranslateService } from '@ngx-translate/core';

@Component({
  selector: 'app-absent-student-popup',
  templateUrl: './absent-student-popup.component.html',
  styleUrls: ['./absent-student-popup.component.scss'],
})
export class AbsentStudentPopupComponent {
  public reasons = [
    { id: 1, reason: 'Illness or Injury' },
    { id: 2, reason: 'Family Commitments' },
    { id: 3, reason: 'Vacations or Travel' },
    { id: 4, reason: 'Personal Reasons' },
  ];

  public absentStudentForm: UntypedFormGroup = new UntypedFormGroup({});

  constructor(
    private readonly translate: TranslateService,
    @Inject(MAT_DIALOG_DATA) public readonly data: any,
  ) {}

  public ngOnInit() {
    this.prepareForm();
  }

  private prepareForm(): void {
    this.absentStudentForm = new UntypedFormGroup({
      absentReason: new UntypedFormControl('', [Validators.required]),
      absentNote: new UntypedFormControl('', [Validators.required]),
    });
  }

  public absentResponse(): void {
    console.log(this.absentStudentForm.value);
  }
}
