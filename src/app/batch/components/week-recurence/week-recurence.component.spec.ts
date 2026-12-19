import { ComponentFixture, TestBed } from '@angular/core/testing';

import { WeekRecurenceComponent } from './week-recurence.component';

describe('WeekRecurenceComponent', () => {
  let component: WeekRecurenceComponent;
  let fixture: ComponentFixture<WeekRecurenceComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [WeekRecurenceComponent],
    });
    fixture = TestBed.createComponent(WeekRecurenceComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
