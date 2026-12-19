import { ComponentFixture, TestBed } from '@angular/core/testing';

import { EmployeeActiveconfirmationComponent } from './employee-activeconfirmation.component';

describe('EmployeeActiveconfirmationComponent', () => {
  let component: EmployeeActiveconfirmationComponent;
  let fixture: ComponentFixture<EmployeeActiveconfirmationComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [EmployeeActiveconfirmationComponent],
    });
    fixture = TestBed.createComponent(EmployeeActiveconfirmationComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
