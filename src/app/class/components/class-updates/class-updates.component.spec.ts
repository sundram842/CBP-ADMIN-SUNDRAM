import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ClassUpdatesComponent } from './class-updates.component';

describe('ClassUpdatesComponent', () => {
  let component: ClassUpdatesComponent;
  let fixture: ComponentFixture<ClassUpdatesComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [ClassUpdatesComponent],
    });
    fixture = TestBed.createComponent(ClassUpdatesComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
