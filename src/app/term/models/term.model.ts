import { Injectable } from '@angular/core';
import { Adapter } from 'src/app/global/utils/adapter';

export class Term {
  id?: number;

  code?: string;

  title?: string;

  description?: string;

  startDate?: Date;

  endDate?: Date;

  recurringStatus?: string;

  runningStatus?: string;

  location?: number;

  batches?: number;

  recurring?: string;

  payCycle?: any;

  interval?: any;

  tags?: any;

  notes?: string;
}
@Injectable({
  providedIn: 'root',
})
export class TermAdapter implements Adapter<Term> {
  adapt(data: any) {
    {
      const term = new Term();
      try {
        term.id = data.id ?? 0;
        term.code = data.code ?? '';
        term.title = data.title ?? '';
        term.description = data.description ?? '';
        term.startDate = new Date(data.from) ?? new Date();
        term.endDate = new Date(data.to) ?? new Date();
        term.recurringStatus = data.recurringStatus ?? '';
        term.runningStatus = data.runningStatus ?? '';
        term.location = data.location ?? '';
        term.batches = data.numberOfBatches;
        term.recurring = data.recurring ?? false;
        term.payCycle = data.payCycle;
      } catch (e) {
        console.log(e);
      }
      return term;
    }
  }
}
