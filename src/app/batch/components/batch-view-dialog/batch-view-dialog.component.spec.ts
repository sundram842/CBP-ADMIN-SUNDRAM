import { ComponentFixture, TestBed } from '@angular/core/testing';

import { BatchViewDialogComponent } from './batch-view-dialog.component';

describe('BatchViewDialogComponent', () => {
  let component: BatchViewDialogComponent;
  let fixture: ComponentFixture<BatchViewDialogComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [BatchViewDialogComponent],
    });
    fixture = TestBed.createComponent(BatchViewDialogComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
