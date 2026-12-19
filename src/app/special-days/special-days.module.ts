import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SharedModule } from '../shared/shared.module';

import { SpecialDaysRoutingModule } from './special-days-routing.module';
import { SpecialDaysListComponent } from './components/special-days-list/special-days-list.component';
import { CreateSpecialDayComponent } from './components/create-special-day/create-special-day.component';
import { ClassSharedModule } from '../class/class-shared.module';

@NgModule({
  declarations: [SpecialDaysListComponent, CreateSpecialDayComponent],
  imports: [
    CommonModule,
    SpecialDaysRoutingModule,
    SharedModule,
    ClassSharedModule,
  ],
})
export class SpecialDaysModule {}
