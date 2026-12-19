import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DayTermsComponent } from './day-terms.component';

describe('DayTermsComponent', () => {
  let component: DayTermsComponent;
  let fixture: ComponentFixture<DayTermsComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [DayTermsComponent],
    });
    fixture = TestBed.createComponent(DayTermsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
