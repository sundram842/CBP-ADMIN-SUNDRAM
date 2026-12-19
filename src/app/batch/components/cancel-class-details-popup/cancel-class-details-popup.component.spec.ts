import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ClassDetaislPopupComponent } from './cancel-class-detaisl-popup.component';

describe('ClassDetaislPopupComponent', () => {
  let component: ClassDetaislPopupComponent;
  let fixture: ComponentFixture<ClassDetaislPopupComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [ClassDetaislPopupComponent],
    });
    fixture = TestBed.createComponent(ClassDetaislPopupComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
