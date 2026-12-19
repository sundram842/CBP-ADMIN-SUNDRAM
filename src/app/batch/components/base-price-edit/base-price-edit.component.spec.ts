import { ComponentFixture, TestBed } from '@angular/core/testing';

import { BasePriceEditComponent } from './base-price-edit.component';

describe('BasePriceEditComponent', () => {
  let component: BasePriceEditComponent;
  let fixture: ComponentFixture<BasePriceEditComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [BasePriceEditComponent],
    });
    fixture = TestBed.createComponent(BasePriceEditComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
