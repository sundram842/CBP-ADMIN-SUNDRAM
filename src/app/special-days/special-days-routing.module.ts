import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { SpecialDaysListComponent } from './components/special-days-list/special-days-list.component';

const routes: Routes = [{ path: '', component: SpecialDaysListComponent }];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class SpecialDaysRoutingModule {}
