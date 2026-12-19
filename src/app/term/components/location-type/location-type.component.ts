import { Component, EventEmitter, Output } from '@angular/core';
import { MatButtonToggleGroup } from '@angular/material/button-toggle';
@Component({
  selector: 'app-location-type',
  templateUrl: './location-type.component.html',
  styleUrls: ['./location-type.component.scss'],
})
export class LocationTypeComponent {
  @Output() locationType = new EventEmitter();

  public locations = [
    { id: 1, name: 'Chesterfeild' },
    { id: 2, name: 'Basking Ridge' },
    { id: 3, name: 'Mt,Laurel' },
  ];

  public onLocationTypeChange(group: MatButtonToggleGroup) {
    let selectedLocationId = group.value;
    const locationType = this.locations.find(
      (type: any) => selectedLocationId === type.id,
    );
    this.locationType.emit(locationType);
  }
}
