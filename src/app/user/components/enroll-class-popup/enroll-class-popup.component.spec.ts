import { ComponentFixture, TestBed } from '@angular/core/testing';

import { EnrollClassPopupComponent } from './enroll-class-popup.component';

describe('EnrollClassPopupComponent', () => {
  let component: EnrollClassPopupComponent;
  let fixture: ComponentFixture<EnrollClassPopupComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [EnrollClassPopupComponent],
    });
    fixture = TestBed.createComponent(EnrollClassPopupComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
