import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TermEditPaycycleComponent } from './term-edit-paycycle.component';

describe('TermEditPaycycleComponent', () => {
  let component: TermEditPaycycleComponent;
  let fixture: ComponentFixture<TermEditPaycycleComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [TermEditPaycycleComponent],
    });
    fixture = TestBed.createComponent(TermEditPaycycleComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
