import { ComponentFixture, TestBed } from '@angular/core/testing';

import { InstructorBatchesComponent } from './instructor-batches.component';

describe('InstructorBatchesComponent', () => {
  let component: InstructorBatchesComponent;
  let fixture: ComponentFixture<InstructorBatchesComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [InstructorBatchesComponent],
    });
    fixture = TestBed.createComponent(InstructorBatchesComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
