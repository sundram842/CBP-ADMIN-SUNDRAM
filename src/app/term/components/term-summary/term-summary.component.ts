import { Component, Input } from '@angular/core';
import { Term } from '../../models/term.model';
import { SessionService } from 'src/app/global/services/session-service/session.service';

@Component({
  selector: 'app-term-summary',
  templateUrl: './term-summary.component.html',
  styleUrls: ['./term-summary.component.scss'],
})
export class TermSummaryComponent {
  public location?: string;

  @Input({ required: true }) public summaryData?: Term;

  constructor(private readonly sessionService: SessionService) {}

  ngOnInit() {
    const locationName = this.sessionService.getLocationDisplayName();
    if (locationName) {
      this.location = locationName;
    }
  }
}
