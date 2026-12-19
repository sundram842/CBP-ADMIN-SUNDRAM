import { ComponentFixture, TestBed } from '@angular/core/testing';

import { StudentRewardFormComponent } from './student-reward-form.component';

describe('StudentRewardFormComponent', () => {
  let component: StudentRewardFormComponent;
  let fixture: ComponentFixture<StudentRewardFormComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [StudentRewardFormComponent],
    });
    fixture = TestBed.createComponent(StudentRewardFormComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
