import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ClassCalendarComponent } from './class-calendar.component';

describe('ClassCalendarComponent', () => {
  let component: ClassCalendarComponent;
  let fixture: ComponentFixture<ClassCalendarComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [ClassCalendarComponent],
    });
    fixture = TestBed.createComponent(ClassCalendarComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
