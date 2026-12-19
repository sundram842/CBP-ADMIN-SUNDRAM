import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CancelBatchconfirmationComponent } from './cancel-batchconfirmation.component';

describe('CancelBatchconfirmationComponent', () => {
  let component: CancelBatchconfirmationComponent;
  let fixture: ComponentFixture<CancelBatchconfirmationComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [CancelBatchconfirmationComponent],
    });
    fixture = TestBed.createComponent(CancelBatchconfirmationComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
