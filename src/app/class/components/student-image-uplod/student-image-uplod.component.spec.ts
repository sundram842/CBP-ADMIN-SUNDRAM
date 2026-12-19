import { ComponentFixture, TestBed } from '@angular/core/testing';

import { StudentImageUplodComponent } from './student-image-uplod.component';

describe('StudentImageUplodComponent', () => {
  let component: StudentImageUplodComponent;
  let fixture: ComponentFixture<StudentImageUplodComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [StudentImageUplodComponent],
    });
    fixture = TestBed.createComponent(StudentImageUplodComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
