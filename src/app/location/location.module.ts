import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { LocationRoutingModule } from './location-routing.module';
import { ChangeLocationComponent } from './components/change-location/change-location.component';
import { SharedModule } from '../shared/shared.module';
import { LocationFormComponent } from './components/location-form/location-form.component';

@NgModule({
  declarations: [ChangeLocationComponent, LocationFormComponent],
  imports: [CommonModule, LocationRoutingModule, SharedModule],
})
export class LocationModule {}
