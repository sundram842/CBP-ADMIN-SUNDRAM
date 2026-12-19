import { ComponentFixture, TestBed } from '@angular/core/testing';

import { BatchRulesComponent } from './batch-rules.component';

describe('BatchRulesComponent', () => {
  let component: BatchRulesComponent;
  let fixture: ComponentFixture<BatchRulesComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [BatchRulesComponent],
    });
    fixture = TestBed.createComponent(BatchRulesComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
