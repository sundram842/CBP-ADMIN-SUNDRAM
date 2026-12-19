import { Component, Inject } from '@angular/core';
import { MatTableDataSource } from '@angular/material/table';
import { ClassService } from '../../services/class.service';
import { SubscriptionBase } from 'src/app/global/utils/subscription-base';
import {
  ConflictClasses,
  StudentDetails,
  StudentsForTrialJoin,
} from '../../models/student.model';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { Session } from '../../models/class.model';
import { MatSnackBar } from '@angular/material/snack-bar';
import { TranslateService } from '@ngx-translate/core';
import { PostTrialErrors } from '../../models/student.constant';

// const ConflictBatchesData: ConflictedBatches[] = [
//   {
//     batchtitle: 'Bollywood on Every Thursday',
//     date: 'Jun 5, 2024',
//     time: '14:25 to 15:25',
//   },
// ];

@Component({
  selector: 'app-add-student-popup',
  templateUrl: './add-student-popup.component.html',
  styleUrls: ['./add-student-popup.component.scss'],
})
export class AddStudentPopupComponent extends SubscriptionBase {
  displayedColumns: string[] = [
    'name',
    'age',
    'accountholder',
    'accountholderemail',
  ];

  public displayedColumnsTwo: string[] = ['batchtitle', 'date', 'time'];

  public conflictClasses = new MatTableDataSource<ConflictClasses>();

  public dataSource = new MatTableDataSource<StudentsForTrialJoin>();

  // public selection = new SelectionModel<PeriodicElement>(true, []);

  public loader: boolean = false;

  public studentDetails?: StudentsForTrialJoin[];

  private debounceTimer: any;

  public studentId: string = '';

  public noRecords?: boolean;

  public errorMessage?: string;

  public filterValue?: string;

  public selectedStudentDetails?: StudentDetails;

  constructor(
    private readonly classService: ClassService,
    @Inject(MAT_DIALOG_DATA) public data: Session,
    private readonly snackBar: MatSnackBar,
    private readonly translate: TranslateService,
    private readonly matDialogRef: MatDialogRef<AddStudentPopupComponent>,
  ) {
    super();
  }

  onCheckboxChange(element: any, isChecked: boolean) {
    if (isChecked) {
      this.studentId = element?.studentDetails?.id;
      this.selectedStudentDetails = element?.studentDetails;
      if (this.data?.batchId)
        this.getConflictClasses(this.studentId, this.data?.batchId);
    } else {
      this.studentId = '';
    }
  }

  public applyFilter(event: Event) {
    this.filterValue = (event.target as HTMLInputElement).value.trim();
    clearTimeout(this.debounceTimer);
    this.debounceTimer = setTimeout(() => {
      if (this.filterValue && this.data) {
        this.getEligibleStudents(this.data?.id, this.filterValue);
      }
    }, 700);
  }

  public getEligibleStudents(batchId: number, keyWord: string) {
    this.loader = true;
    this.dataSubs.push(
      this.classService
        .getEligibleStudentsForTrail(batchId, keyWord)
        .subscribe((response) => {
          if (response.success && response?.studentsData) {
            this.dataSource.data = response?.studentsData;
          } else {
            this.dataSource.data = [];
          }
          this.loader = false;
        }),
    );
  }

  public getConflictClasses(studentId: string, batchId: number) {
    this.loader = true;
    this.dataSubs.push(
      this.classService
        .getConflictClasses(studentId, batchId)
        .subscribe((response) => {
          if (response.success && response?.responseData) {
            this.conflictClasses.data = response?.responseData;
          } else {
            this.conflictClasses.data = [];
          }
          this.loader = false;
        }),
    );
  }

  public postTrailAnswers() {
    this.loader = true;
    if (this.data?.batchId && this.studentId !== '') {
      const postBody = {
        classId: this.data?.id,
      };
      this.dataSubs.push(
        this.classService
          .postTrialAnswers(this.data?.batchId, postBody, this.studentId)
          .subscribe((response) => {
            if (response.success) {
              this.snackBar.open(
                this.translate.instant('CLASSES.ADDED_TRIAL_SUCCESSFULLY'),
                this.translate.instant('GLOBAL.ok'),
                {
                  duration: 5000,
                },
              );
              this.matDialogRef.close(true);
            } else {
              switch (response?.message) {
                case PostTrialErrors.ERROR_STUDENT_ALREADY_ENROLLED:
                  this.errorMessage = this.translate.instant(
                    'CLASSES.ERROR_STUDENT_ALREADY_ENROLLED',
                  );
                  break;
                case PostTrialErrors.ERROR_USER_NOT_ELIGIBLE_FOR_BASE_BATCH:
                  this.errorMessage = this.translate.instant(
                    'CLASSES.ERROR_USER_NOT_ELIGIBLE_FOR_BASE_BATCH',
                  );
                  break;
                case PostTrialErrors.ERROR_APPLICABLE_BATCH_NOT_FOUND:
                  this.errorMessage = this.translate.instant(
                    'CLASSES.ERROR_APPLICABLE_BATCH_NOT_FOUND',
                  );
                  break;
                case PostTrialErrors.ERROR_BATCH_ELIGIBILITY_NOT_VALID:
                  this.errorMessage = this.translate.instant(
                    'CLASSES.ERROR_BATCH_ELIGIBILITY_NOT_VALID',
                  );
                  break;
                default:
                  this.errorMessage = this.translate.instant('GLOBAL.ERROR');
              }

              if (this.errorMessage) {
                this.snackBar.open(
                  this.errorMessage,
                  this.translate.instant('GLOBAL.ok'),
                  { duration: 5000 },
                );
              }
              this.matDialogRef.close();
            }
            this.loader = false;
          }),
      );
    }
  }
}
