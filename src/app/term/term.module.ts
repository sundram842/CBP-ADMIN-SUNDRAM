import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { TermRoutingModule } from './term-routing.module';
import { TermListComponent } from './components/term-list/term-list.component';
import { TermViewDialogComponent } from './components/term-view-dialog/term-view-dialog.component';
import { TermFormComponent } from './components/term-form/term-form.component';
import { SharedModule } from '../shared/shared.module';
import { LocationTypeComponent } from './components/location-type/location-type.component';
import { TermSummaryComponent } from './components/term-summary/term-summary.component';
import { TermFrequencyEditComponent } from './components/term-frequency-edit/term-frequency-edit.component';
import { CancelTermComponent } from './components/cancel-term/cancel-term.component';
import { TermViewComponent } from './components/term-view/term-view.component';
import { TermCalendarComponent } from './components/term-calendar/term-calendar.component';
import { CalendarModule, DateAdapter } from 'angular-calendar';
import { adapterFactory } from 'angular-calendar/date-adapters/date-fns';
import { BatchSharedModule } from '../batch/batch-shared.module';
import { DayTermsComponent } from './components/day-terms/day-terms.component';
import { TermEditPaycycleComponent } from './components/term-edit-paycycle/term-edit-paycycle.component';
import { TermDetailsEditComponent } from './components/term-details-edit/term-details-edit.component';
import { TermFormDialogComponent } from './components/term-form-dialog/term-form-dialog.component';

@NgModule({
  declarations: [
    TermListComponent,
    TermViewDialogComponent,
    TermFormDialogComponent,
    TermFormComponent,
    LocationTypeComponent,
    TermSummaryComponent,
    TermFrequencyEditComponent,
    CancelTermComponent,
    TermViewComponent,
    TermDetailsEditComponent,
    TermCalendarComponent,
    // TagAutocompleteComponent,
    // CreateTagFormComponent
    // CalendarHeaderComponent,
    DayTermsComponent,
    TermEditPaycycleComponent,
  ],
  imports: [
    CommonModule,
    SharedModule,
    TermRoutingModule,
    BatchSharedModule,
    CalendarModule.forRoot({
      provide: DateAdapter,
      useFactory: adapterFactory,
    }),
  ],
})
export class TermModule {}
