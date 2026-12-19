import { ComponentFixture, TestBed } from '@angular/core/testing';

import { BatchDetailsEditComponent } from './batch-details-edit.component';

describe('BatchDetailsEditComponent', () => {
  let component: BatchDetailsEditComponent;
  let fixture: ComponentFixture<BatchDetailsEditComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [BatchDetailsEditComponent],
    });
    fixture = TestBed.createComponent(BatchDetailsEditComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
