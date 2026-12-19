import { ComponentFixture, TestBed } from '@angular/core/testing';

import { EnrollmentDetailsPopupComponent } from './enrollment-details-popup.component';

describe('EnrollmentDetailsPopupComponent', () => {
  let component: EnrollmentDetailsPopupComponent;
  let fixture: ComponentFixture<EnrollmentDetailsPopupComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [EnrollmentDetailsPopupComponent],
    });
    fixture = TestBed.createComponent(EnrollmentDetailsPopupComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
