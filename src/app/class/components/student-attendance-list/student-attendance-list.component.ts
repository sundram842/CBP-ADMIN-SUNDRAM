import {
  Component,
  EventEmitter,
  Input,
  OnDestroy,
  Output,
} from '@angular/core';
import { MatTableDataSource } from '@angular/material/table';
import { ClassService } from '../../services/class.service';
import {
  StudentAttendanceList,
  StudentsBatches,
} from '../../models/student.model';
import {
  UntypedFormControl,
  UntypedFormGroup,
  Validators,
} from '@angular/forms';
import { SubscriptionBase } from 'src/app/global/utils/subscription-base';
import { Student } from 'src/app/student/models/student-constant';
@Component({
  selector: 'app-student-attendance-list',
  templateUrl: './student-attendance-list.component.html',
  styleUrls: ['./student-attendance-list.component.scss'],
})
export class StudentAttendanceListComponent
  extends SubscriptionBase
  implements OnDestroy
{
  public studentBatches?: StudentsBatches[];

  public dataSource!: MatTableDataSource<StudentAttendanceList>;

  public errorMessage?: string;

  // public loader: boolean = false;

  @Input({ required: true }) studentId!: string;

  @Input({ required: true }) batchTitle!: string;

  @Input({ required: true }) context!: string;

  @Output() loader = new EventEmitter<boolean>();

  public attendanceList?: StudentAttendanceList[];

  constructor(private readonly classService: ClassService) {
    super();
  }

  public attendanceForm: UntypedFormGroup = new UntypedFormGroup({});

  public titleId!: number;

  @Input({ required: true }) selectedTab!: number;

  public seletedbatch?: string;

  displayedColumns: string[] = ['day', 'timing', 'attendence'];

  public ngOnChanges() {
    if (this.selectedTab === 1 && this.studentId) {
      this.getBatches(this.studentId);
    }
  }

  public prepareForm() {
    this.attendanceForm = new UntypedFormGroup({
      batch: new UntypedFormControl(this.titleId ?? '', [Validators.required]),
    });
  }

  public getBatches(id: string): void {
    //this.loader.emit(true);
    this.dataSubs.push(
      this.classService.getStudentBatches(id).subscribe((response) => {
        if (response.success && response.responseData) {
          this.studentBatches = response.responseData;
          if (this.context === Student.ATTENDANCE) {
            this.prepareForm();
            this.studentBatches.forEach((value) => {
              if (this.batchTitle === value.batchTitle) {
                this.titleId = value.batchId;
                this.getAttendanceList(value);
              }
            });
          } else {
            this.titleId = this.studentBatches[0]?.batchId;
            this.prepareForm();
            this.getAttendanceList(this.studentBatches[0]);
          }
        } else {
          this.errorMessage = response.message;
        }
      }),
    );
  }

  public getAttendanceList(batch: StudentsBatches) {
    this.loader.emit(true);
    this.seletedbatch = batch.batchTitle;
    this.dataSubs.push(
      this.classService
        .getStudentAttendance(batch.batchId, this.studentId)
        .subscribe((response) => {
          if (response.success && response.attendance) {
            this.dataSource = new MatTableDataSource<StudentAttendanceList>(
              response.attendance,
            );
            this.attendanceList = response.attendance;
          } else {
            this.errorMessage = response.message;
          }
          this.loader.emit(false);
        }),
    );
  }

  ngOnDestroy(): void {
    this.clearDataSubs();
  }
}
