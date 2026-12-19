import { Injectable } from '@angular/core';
import { Adapter } from '../utils/adapter';

export class DomainDetails {
  id!: number;

  name!: string;

  status!: string;

  domain!: string;

  last_modified_by?: string;

  last_modified_at?: string;
}

@Injectable({
  providedIn: 'root',
})
export class DomainAdapter implements Adapter<DomainDetails> {
  adapt(data: any): DomainDetails {
    const domain = new DomainDetails();
    try {
      domain.name = data.name;
    } catch (e) {
      console.log(e);
    }
    return domain;
  }
}
