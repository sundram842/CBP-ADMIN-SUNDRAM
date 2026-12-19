import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TermSummaryComponent } from './term-summary.component';

describe('TermSummaryComponent', () => {
  let component: TermSummaryComponent;
  let fixture: ComponentFixture<TermSummaryComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [TermSummaryComponent],
    });
    fixture = TestBed.createComponent(TermSummaryComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
