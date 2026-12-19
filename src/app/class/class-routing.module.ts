import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { ClassScheduleComponent } from './components/class-schedule/class-schedule.component';
import { ClassViewDialogComponent } from './components/class-view-dialog/class-view-dialog.component';

const routes: Routes = [
  { path: '', component: ClassScheduleComponent },
  { path: ':id', component: ClassViewDialogComponent },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class ClassRoutingModule {}
