import { Component, EventEmitter, Input, Output } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { TranslateService } from '@ngx-translate/core';
import { StudentImageUplodComponent } from '../student-image-uplod/student-image-uplod.component';
import {
  ClassService,
  StudentDetailResponse,
} from '../../services/class.service';
import { StudentDetails } from '../../models/student-details';
import { SubscriptionBase } from 'src/app/global/utils/subscription-base';
import { Student } from 'src/app/student/models/student-constant';
import { MatSnackBar } from '@angular/material/snack-bar';
import { Address } from '../../models/address';
import { EmployeeDetailsPopupComponent } from 'src/app/employee/components/employee-details-view/employee-details-view.component';

@Component({
  selector: 'app-student-details',
  templateUrl: './student-details.component.html',
  styleUrls: ['./student-details.component.scss'],
})
export class StudentDetailsComponent extends SubscriptionBase {
  @Input({ required: true }) studentId!: string;

  @Input({ required: true }) classId!: number;

  @Input({ required: true }) className!: string;

  @Input({ required: true }) context!: string;

  @Output() studentName = new EventEmitter<string>();

  @Output() loader = new EventEmitter<boolean>();

  @Output() rewardsTabIndex = new EventEmitter();

  public studentDetails!: StudentDetails;

  public showError: boolean = false;

  public student = Student;

  public rewardsIndex?: number;

  public studentFullAddress!: string;

  @Input({ required: true }) selectedTab!: number;

  constructor(
    private readonly dialog: MatDialog,
    private readonly classService: ClassService,
    private readonly snackBar: MatSnackBar,
    private readonly translate: TranslateService,
  ) {
    super();
  }

  public ngOnChanges(): void {
    if (this.selectedTab === 0) this.getStudentDetails();
  }

  private getStudentDetails() {
    this.loader.emit(true);
    if (this.context === Student.ATTENDANCE) {
      this.dataSubs.push(
        this.classService
          .getStudentDetails(this.classId, this.studentId)
          .subscribe((response: StudentDetailResponse) => {
            if (response?.success && response?.data) {
              this.studentDetails = response?.data;
              this.getStudentAddress(this.studentDetails?.address);

              this.sendDataToStudentViewData();
            } else {
              this.snackBar.open(
                this.translate.instant('GLOBAL.SOMETHING_WENT_WRONG'),
                this.translate.instant('OK'),
                {
                  duration: 5000,
                },
              );
              this.showError = true;
            }
            this.loader.emit(false);
          }),
      );
    } else {
      this.dataSubs.push(
        this.classService
          .getStudentData(this.studentId)
          .subscribe((response: StudentDetailResponse) => {
            if (response?.success && response?.data) {
              this.studentDetails = response?.data;
              this.getStudentAddress(this.studentDetails?.address);
              this.sendDataToStudentViewData();
            } else {
              this.showError = true;
              this.snackBar.open(
                this.translate.instant('GLOBAL.SOMETHING_WENT_WRONG'),
                this.translate.instant('OK'),
                {
                  duration: 5000,
                },
              );
            }
            this.loader.emit(false);
          }),
      );
    }
  }

  public sendDataToStudentViewData() {
    const dataToSend = `${this.studentDetails.firstName} ${this.studentDetails.lastName}`;
    this.studentName.emit(dataToSend);
  }

  public uploadImage(): void {
    this.dialog.open(StudentImageUplodComponent, { width: '300px' });
  }

  public employeeDetails(): void {
    this.dialog.open(EmployeeDetailsPopupComponent, {
      disableClose: true,
      width: '400px',
      panelClass: ['custommodal'],
    });
  }

  public rewardsTab() {
    this.rewardsTabIndex.emit();
  }

  getStudentAddress(studentAddress: Address) {
    let studentFullAddress = '';

    const propertiesToInclude: (keyof typeof studentAddress)[] = [
      'streetNumber',
      'streetName',
      'suite',
      'landmark',
      'city',
      'state',
      'country',
      'postalCode',
    ];
    studentFullAddress += propertiesToInclude
      .map((property) => studentAddress[property])
      .filter((value) => value)
      .join(', ');
    this.studentFullAddress = studentFullAddress;
  }

  ngOnDestroy(): void {
    this.clearDataSubs();
  }
}
