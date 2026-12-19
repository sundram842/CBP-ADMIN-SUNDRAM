import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SharedModule } from 'src/app/shared/shared.module';
import { EmployeeListComponent } from './components/employee-list/employee-list.component';

@NgModule({
  declarations: [EmployeeListComponent],
  imports: [CommonModule, SharedModule],
  exports: [EmployeeListComponent],
})
export class EmployeeSharedModule {}
