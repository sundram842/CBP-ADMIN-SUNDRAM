import { SelectionModel } from '@angular/cdk/collections';
import { Component, EventEmitter, Output } from '@angular/core';
import { MatCheckboxChange } from '@angular/material/checkbox';
import { MatTableDataSource } from '@angular/material/table';
import { Student } from '../../models/student.model';

@Component({
  selector: 'app-student-list',
  templateUrl: './student-list.component.html',
  styleUrls: ['./student-list.component.scss'],
})
export class StudentListComponent {
  @Output() selectedStudents = new EventEmitter();

  public hasSingleSelection: boolean = false;

  studentData: Student[] = [
    { id: 1, name: 'Kenny Sheen', age: 24, gender: 'Male' },
    { id: 2, name: 'John Gresham', age: 22, gender: 'Male' },
    { id: 3, name: 'Steeve Smith', age: 24, gender: 'Male' },
    { id: 4, name: 'Robert', age: 19, gender: 'Male' },
    { id: 5, name: 'Stefen', age: 21, gender: 'Male' },
  ];

  displayedColumns: string[] = ['select', 'name', 'age', 'gender'];

  dataSource = new MatTableDataSource<Student>(this.studentData);

  selection = new SelectionModel<Student>(true, []);

  isAllSelected() {
    const numSelected = this.selection.selected.length;
    const numRows = this.dataSource.data.length;
    return numSelected === numRows;
  }

  /** Selects all rows if they are not all selected; otherwise clear selection. */
  toggleAllRows() {
    if (this.isAllSelected()) {
      this.selection.clear();
      return;
    }

    this.selection.select(...this.dataSource.data);
  }

  /** The label for the checkbox on the passed row */
  checkboxLabel(row?: Student): string {
    if (!row) {
      return `${this.isAllSelected() ? 'deselect' : 'select'} all`;
    }
    return `${this.selection.isSelected(row) ? 'deselect' : 'select'} row ${
      row.id + 1
    }`;
  }

  onStudentChange(event: MatCheckboxChange, student?: any): void {
    const isSelected = event.checked;
    if (this.hasSingleSelection) {
      this.selection.clear();
    }
    if (student && isSelected) {
      this.selection.toggle(student);
    }
    this.selectedStudents.emit(this.selection.selected);
  }

  applyFilter(event: Event) {
    const filterValue = (event.target as HTMLInputElement).value;
    this.dataSource.filter = filterValue.trim().toLowerCase();

    if (this.dataSource.paginator) {
      this.dataSource.paginator.firstPage();
    }
  }

  masterToggle() {
    if (this.isAllSelected()) {
      this.selection.clear();
      return;
    }

    this.selection.select(...this.dataSource.data);
  }
}
