import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { EmployeeListComponent } from './components/employee-list/employee-list.component';
import { EmployeeDetailsTabsmodalComponent } from './components/employee-details-tabsmodal/employee-details-tabsmodal.component';

const routes: Routes = [
  { path: '', component: EmployeeListComponent },
  { path: ':memberId', component: EmployeeDetailsTabsmodalComponent },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class EmployeeRoutingModule {}
