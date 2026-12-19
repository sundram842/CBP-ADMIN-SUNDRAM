import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PendingAssignmentComponent } from './pending-assignment.component';

describe('PendingAssignmentComponent', () => {
  let component: PendingAssignmentComponent;
  let fixture: ComponentFixture<PendingAssignmentComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [PendingAssignmentComponent],
    });
    fixture = TestBed.createComponent(PendingAssignmentComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
