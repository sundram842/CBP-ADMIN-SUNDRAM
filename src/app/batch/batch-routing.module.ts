import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { BatchListComponent } from './components/batch-list/batch-list.component';
import { BatchViewDialogComponent } from './components/batch-view-dialog/batch-view-dialog.component';

const routes: Routes = [
  { path: '', component: BatchListComponent },
  { path: ':id', component: BatchViewDialogComponent },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class BatchRoutingModule {}
