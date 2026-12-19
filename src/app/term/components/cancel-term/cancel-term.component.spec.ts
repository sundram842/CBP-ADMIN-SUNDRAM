import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CancelTermComponent } from './cancel-term.component';

describe('CancelTermComponent', () => {
  let component: CancelTermComponent;
  let fixture: ComponentFixture<CancelTermComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [CancelTermComponent],
    });
    fixture = TestBed.createComponent(CancelTermComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
