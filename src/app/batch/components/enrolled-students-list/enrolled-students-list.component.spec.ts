import { ComponentFixture, TestBed } from '@angular/core/testing';

import { EnrolledStudentsListComponent } from './enrolled-students-list.component';

describe('EnrolledStudentsListComponent', () => {
  let component: EnrolledStudentsListComponent;
  let fixture: ComponentFixture<EnrolledStudentsListComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [EnrolledStudentsListComponent],
    });
    fixture = TestBed.createComponent(EnrolledStudentsListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
