import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { LeaveRequestsListComponent } from './components/leave-requests-list/leave-requests-list.component';

const routes: Routes = [
  {
    path: '',
    component: LeaveRequestsListComponent,
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class LeaveRequestsRoutingModule {}
