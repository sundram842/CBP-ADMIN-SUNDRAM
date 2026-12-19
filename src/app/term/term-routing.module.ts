import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { TermListComponent } from './components/term-list/term-list.component';
import { TermViewDialogComponent } from './components/term-view-dialog/term-view-dialog.component';

const routes: Routes = [
  { path: '', component: TermListComponent },
  { path: ':termId', component: TermViewDialogComponent },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class TermRoutingModule {}
