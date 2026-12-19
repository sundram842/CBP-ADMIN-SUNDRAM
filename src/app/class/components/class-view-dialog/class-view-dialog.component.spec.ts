import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ClassViewDialogComponent } from './class-view-dialog.component';

describe('ClassViewDialogComponent', () => {
  let component: ClassViewDialogComponent;
  let fixture: ComponentFixture<ClassViewDialogComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [ClassViewDialogComponent],
    });
    fixture = TestBed.createComponent(ClassViewDialogComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
