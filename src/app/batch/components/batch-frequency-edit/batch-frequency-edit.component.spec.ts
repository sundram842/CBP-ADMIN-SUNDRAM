import { ComponentFixture, TestBed } from '@angular/core/testing';

import { BatchFrequencyEditComponent } from './batch-frequency-edit.component';

describe('BatchFrequencyEditComponent', () => {
  let component: BatchFrequencyEditComponent;
  let fixture: ComponentFixture<BatchFrequencyEditComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [BatchFrequencyEditComponent],
    });
    fixture = TestBed.createComponent(BatchFrequencyEditComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
