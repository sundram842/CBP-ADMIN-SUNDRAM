import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TermViewDialogComponent } from './term-view-dialog.component';

describe('TermViewDialogComponent', () => {
  let component: TermViewDialogComponent;
  let fixture: ComponentFixture<TermViewDialogComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [TermViewDialogComponent],
    });
    fixture = TestBed.createComponent(TermViewDialogComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
