import { ComponentFixture, TestBed } from '@angular/core/testing';

import { LeaveRequestsDetailsPopupComponent } from './leave-requests-details-popup.component';

describe('LeaveRequestsDetailsPopupComponent', () => {
  let component: LeaveRequestsDetailsPopupComponent;
  let fixture: ComponentFixture<LeaveRequestsDetailsPopupComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [LeaveRequestsDetailsPopupComponent],
    });
    fixture = TestBed.createComponent(LeaveRequestsDetailsPopupComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
