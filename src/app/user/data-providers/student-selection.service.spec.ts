import { TestBed } from '@angular/core/testing';

import { StudentSelectionService } from './student-selection.service';

describe('StudentSelectionService', () => {
  let service: StudentSelectionService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(StudentSelectionService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
