import { ComponentFixture, TestBed } from '@angular/core/testing';

import { EmployeeDetailsTabsmodalComponent } from './employee-details-tabsmodal.component';

describe('EmployeeDetailsTabsmodalComponent', () => {
  let component: EmployeeDetailsTabsmodalComponent;
  let fixture: ComponentFixture<EmployeeDetailsTabsmodalComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [EmployeeDetailsTabsmodalComponent],
    });
    fixture = TestBed.createComponent(EmployeeDetailsTabsmodalComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
