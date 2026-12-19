import { ComponentFixture, TestBed } from '@angular/core/testing';

import { EligibilityCriteriaEditComponent } from './eligibility-criteria-edit.component';

describe('EligibilityCriteriaEditComponent', () => {
  let component: EligibilityCriteriaEditComponent;
  let fixture: ComponentFixture<EligibilityCriteriaEditComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [EligibilityCriteriaEditComponent],
    });
    fixture = TestBed.createComponent(EligibilityCriteriaEditComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
