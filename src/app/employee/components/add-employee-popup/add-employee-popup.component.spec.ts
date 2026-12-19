import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AddEmployeePopupComponent } from './add-employee-popup.component';

describe('AddEmployeePopupComponent', () => {
  let component: AddEmployeePopupComponent;
  let fixture: ComponentFixture<AddEmployeePopupComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [AddEmployeePopupComponent],
    });
    fixture = TestBed.createComponent(AddEmployeePopupComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
