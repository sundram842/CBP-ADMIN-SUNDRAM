import { ComponentFixture, TestBed } from '@angular/core/testing';

import { StudentSelectionCardComponent } from './student-selection-card.component';

describe('StudentSelectionCardComponent', () => {
  let component: StudentSelectionCardComponent;
  let fixture: ComponentFixture<StudentSelectionCardComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [StudentSelectionCardComponent],
    });
    fixture = TestBed.createComponent(StudentSelectionCardComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
