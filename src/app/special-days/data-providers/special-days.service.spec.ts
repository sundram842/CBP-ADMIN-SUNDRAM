import { TestBed } from '@angular/core/testing';
import { SpecialDayService } from './special-days.service';

describe('SpecialDaysService', () => {
  let service: SpecialDayService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(SpecialDayService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
