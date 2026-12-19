import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PostClassUpdatesFormComponent } from './post-class-updates-form.component';

describe('PostClassUpdatesFormComponent', () => {
  let component: PostClassUpdatesFormComponent;
  let fixture: ComponentFixture<PostClassUpdatesFormComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [PostClassUpdatesFormComponent],
    });
    fixture = TestBed.createComponent(PostClassUpdatesFormComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
