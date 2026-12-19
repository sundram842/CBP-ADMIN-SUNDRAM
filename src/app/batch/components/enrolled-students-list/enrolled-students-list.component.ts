import { Component, Input } from '@angular/core';
import {
  EnrolledResponse,
  EnrolledStudents,
} from '../../models/enrolled-students';
import { MatTableDataSource } from '@angular/material/table';
import { RefundType } from '../../models/batch-constants';

@Component({
  selector: 'app-enrolled-students-list',
  templateUrl: './enrolled-students-list.component.html',
  styleUrls: ['./enrolled-students-list.component.scss'],
})
export class EnrolledStudentsListComponent {
  @Input() enrolledStudents!: EnrolledResponse;

  @Input({ required: true }) dataSource!: MatTableDataSource<EnrolledStudents>;

  @Input({ required: true }) refundType!: string;

  public refund = RefundType;

  public displayedColumns = [
    'Student Name',
    'Email',
    'Source',
    'Refund Amount',
  ];
}
