import { ComponentFixture, TestBed } from '@angular/core/testing';

import { StudentRewardsComponent } from './student-rewards.component';

describe('StudentRewardsComponent', () => {
  let component: StudentRewardsComponent;
  let fixture: ComponentFixture<StudentRewardsComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [StudentRewardsComponent],
    });
    fixture = TestBed.createComponent(StudentRewardsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
