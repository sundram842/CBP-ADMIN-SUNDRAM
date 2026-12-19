import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TermCalendarComponent } from './term-calendar.component';

describe('TermCalendarComponent', () => {
  let component: TermCalendarComponent;
  let fixture: ComponentFixture<TermCalendarComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [TermCalendarComponent],
    });
    fixture = TestBed.createComponent(TermCalendarComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
