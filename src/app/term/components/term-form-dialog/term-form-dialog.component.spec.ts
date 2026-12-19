import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TermFormDialogComponent } from './term-form-dialog.component';

describe('TermFormDialogComponent', () => {
  let component: TermFormDialogComponent;
  let fixture: ComponentFixture<TermFormDialogComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [TermFormDialogComponent],
    });
    fixture = TestBed.createComponent(TermFormDialogComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
