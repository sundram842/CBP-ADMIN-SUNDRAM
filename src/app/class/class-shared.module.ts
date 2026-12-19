import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SharedModule } from 'src/app/shared/shared.module';
import { SessionsComponent } from '../batch/components/sessions/sessions.component';
import { EligibilityCriteriaComponent } from './components/eligibility-criteria/eligibility-criteria.component';

@NgModule({
  declarations: [SessionsComponent, EligibilityCriteriaComponent],
  imports: [CommonModule, SharedModule],
  exports: [SessionsComponent, EligibilityCriteriaComponent],
})
export class ClassSharedModule {}
