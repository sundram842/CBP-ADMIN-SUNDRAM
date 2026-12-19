import { ComponentFixture, TestBed } from '@angular/core/testing';

import { RejectReasonsPopupComponent } from './reject-reasons-popup.component';

describe('RejectReasonsPopupComponent', () => {
  let component: RejectReasonsPopupComponent;
  let fixture: ComponentFixture<RejectReasonsPopupComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [RejectReasonsPopupComponent],
    });
    fixture = TestBed.createComponent(RejectReasonsPopupComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
