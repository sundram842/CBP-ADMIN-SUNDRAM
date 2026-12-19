import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TermDetailsEditComponent } from './term-details-edit.component';

describe('BatchDetailsEditComponent', () => {
  let component: TermDetailsEditComponent;
  let fixture: ComponentFixture<TermDetailsEditComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [TermDetailsEditComponent],
    });
    fixture = TestBed.createComponent(TermDetailsEditComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
