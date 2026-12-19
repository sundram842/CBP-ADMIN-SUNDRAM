import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MaterialModule } from './material/material.module';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { TranslateModule } from '@ngx-translate/core';
import { ConfirmationDialogComponent } from '../global/components/confirmation-dialog/confirmation-dialog.component';
import { MatSelectSearchComponent } from '../global/components/mat-select-search/mat-select-search.component';
import {
  MomentDateAdapter,
  MAT_MOMENT_DATE_ADAPTER_OPTIONS,
} from '@angular/material-moment-adapter';
import {
  DateAdapter,
  MAT_DATE_FORMATS,
  MAT_DATE_LOCALE,
} from '@angular/material/core';
import { MY_FORMATS } from './custom-date-format/custom-date-format';
import { FileUploadModule } from 'ng2-file-upload';
import { AutofocusDirective } from '../global/directives/auto-focus-directive/autofocus.directive';
import { MatDialogModule } from '@angular/material/dialog';
import { MatStepperModule } from '@angular/material/stepper';
import { MatRadioModule } from '@angular/material/radio';
import { MatButtonToggleModule } from '@angular/material/button-toggle';
import { MatSnackBarModule } from '@angular/material/snack-bar';
import { MatChipsModule } from '@angular/material/chips';
import { TagAutocompleteComponent } from '../term/components/tag-autocomplete/tag-autocomplete.component';
import { CreateTagFormComponent } from '../term/components/create-tag-form/create-tag-form.component';
import { NgxMaterialTimepickerModule } from 'ngx-material-timepicker';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { CalendarHeaderComponent } from '../term/components/calendar-header/calendar-header.component';
import { CustomDatePipe } from '../global/pipes/custom-date-pipe/custom-date.pipe';
import { EditConfirmationComponent } from '../global/components/edit-confirmation/edit-confirmation.component';
import { MatTabsModule } from '@angular/material/tabs';
import { FindIndexPipe } from '../global/pipes/find-index.pipe';
import { MatFormFieldModule } from '@angular/material/form-field';
@NgModule({
  declarations: [
    ConfirmationDialogComponent,
    MatSelectSearchComponent,
    AutofocusDirective,
    CustomDatePipe,
    FindIndexPipe,
    TagAutocompleteComponent,
    CreateTagFormComponent,
    CalendarHeaderComponent,
    EditConfirmationComponent,
  ],
  imports: [
    CommonModule,
    TranslateModule,
    MaterialModule,
    FormsModule,
    ReactiveFormsModule,
    FileUploadModule,
    MatRadioModule,
    MatButtonToggleModule,
    MatSnackBarModule,
    MatChipsModule,
    NgxMaterialTimepickerModule,
    MatDatepickerModule,
    MatTabsModule,
    MatFormFieldModule,
  ],
  exports: [
    ConfirmationDialogComponent,
    TranslateModule,
    MaterialModule,
    FormsModule,
    ReactiveFormsModule,
    MatSelectSearchComponent,
    FileUploadModule,
    AutofocusDirective,
    CustomDatePipe,
    FindIndexPipe,
    MatDialogModule,
    MatStepperModule,
    MatButtonToggleModule,
    MatChipsModule,
    MatTabsModule,
    TagAutocompleteComponent,
    CreateTagFormComponent,
    NgxMaterialTimepickerModule,
    MatDatepickerModule,
    CalendarHeaderComponent,
    EditConfirmationComponent,
    MatFormFieldModule,
  ],
  providers: [
    {
      provide: DateAdapter,
      useClass: MomentDateAdapter,
      deps: [MAT_DATE_LOCALE, MAT_MOMENT_DATE_ADAPTER_OPTIONS],
    },

    { provide: MAT_DATE_FORMATS, useValue: MY_FORMATS },
  ],
})
export class SharedModule {}
