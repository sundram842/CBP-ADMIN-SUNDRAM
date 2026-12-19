import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AssignStudentPopupComponent } from './assign-student-popup.component';

describe('AssignStudentPopupComponent', () => {
  let component: AssignStudentPopupComponent;
  let fixture: ComponentFixture<AssignStudentPopupComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [AssignStudentPopupComponent],
    });
    fixture = TestBed.createComponent(AssignStudentPopupComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
