import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TermFrequencyEditComponent } from './term-frequency-edit.component';

describe('TermFrequencyEditComponent', () => {
  let component: TermFrequencyEditComponent;
  let fixture: ComponentFixture<TermFrequencyEditComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [TermFrequencyEditComponent],
    });
    fixture = TestBed.createComponent(TermFrequencyEditComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
