import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AbsentStudentPopupComponent } from './absent-student-popup.component';

describe('AbsentStudentPopupComponent', () => {
  let component: AbsentStudentPopupComponent;
  let fixture: ComponentFixture<AbsentStudentPopupComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [AbsentStudentPopupComponent],
    });
    fixture = TestBed.createComponent(AbsentStudentPopupComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
