import { ComponentFixture, TestBed } from '@angular/core/testing';

import { EnrollAdressComponent } from './enroll-address.component';

describe('EnrollAdressComponent', () => {
  let component: EnrollAdressComponent;
  let fixture: ComponentFixture<EnrollAdressComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [EnrollAdressComponent],
    });
    fixture = TestBed.createComponent(EnrollAdressComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
