import {
  Component,
  EventEmitter,
  Input,
  Output,
  SimpleChanges,
} from '@angular/core';
import {
  BatchService,
  ScheduleResponse,
} from '../../data-providers/batch.service';
import { MatTableDataSource } from '@angular/material/table';
import { SubscriptionBase } from 'src/app/global/utils/subscription-base';
import { Schedule } from '../../models/schedule';
import { CreateFrequency } from '../../models/update-frequency';
import { MatSnackBar } from '@angular/material/snack-bar';
import { TranslateService } from '@ngx-translate/core';
import { CreateBatchError } from '../../models/batch-constant';
import { Subject } from 'rxjs';
import { debounceTime } from 'rxjs/operators';

interface DateRange {
  endDate: Date;
  fromDate: Date;
}

export interface MaxOccurenceErr {
  maxOccurenceError: boolean;
  errMsg?: string;
}
@Component({
  selector: 'app-schedule-details',
  templateUrl: './schedule-details.component.html',
  styleUrls: ['./schedule-details.component.scss'],
})
export class ScheduleDetailsComponent extends SubscriptionBase {
  public dataSource!: MatTableDataSource<Schedule>;

  public timings!: Schedule[];

  @Input() recurring?: CreateFrequency;

  @Input({ required: false }) termEndDate?: Date;

  @Output() dateRange = new EventEmitter<DateRange>();

  @Output() fromDate = new EventEmitter<Date>();

  @Output() maxOccurenceErr = new EventEmitter<MaxOccurenceErr>();

  @Output() loader = new EventEmitter<boolean>();

  @Output() totalNoOfClassOccurrences = new EventEmitter<number>();

  public errorMessage?: string;

  public displayedColumns = ['date', 'day', 'timing', 'reason'];

  public responseData?: Schedule[];

  public showError?: boolean;

  public maxOccurenceError: boolean = false;

  public totalNoOfOccurrences?: number = 0;

  public createBatchError = CreateBatchError;

  private changesSlotsSubject: Subject<void> = new Subject<void>();

  public previousRepeatOnValues =
    this.recurring?.recurringPattern?.repeatOn?.length;

  constructor(
    private batchService: BatchService,
    private snackbar: MatSnackBar,
    private readonly translate: TranslateService,
  ) {
    super();
    this.changesSlotsSubject.pipe(debounceTime(700)).subscribe(() => {
      this.postSlots();
    });
  }

  ngOnInit(): void {
    this.postSlots();
  }

  public postSlots() {
    if (this.recurring && this.termEndDate) {
      this.batchService.showLoader();
      this.dataSubs.push(
        this.batchService
          .postSlots(this.recurring, this.termEndDate)
          .subscribe({
            next: (response: ScheduleResponse) => {
              if (response.success && response.responseData) {
                this.showError = false;
                this.dataSource = new MatTableDataSource<Schedule>(
                  response.responseData,
                );
                this.dateRange.emit({
                  fromDate: response.responseData[0].start,
                  endDate:
                    response.responseData[response.responseData?.length - 1]
                      .start,
                });
                this.maxOccurenceError = false;
                const data = {
                  maxOccurenceError: this.maxOccurenceError,
                };
                this.maxOccurenceErr.emit(data);
                this.totalNoOfOccurrences = response.responseData.filter(
                  (item) => item.skipped === false,
                ).length;
                this.totalNoOfClassOccurrences.emit(this.totalNoOfOccurrences);
              } else {
                this.showError = true;
                this.errorMessage = response.message;
                if (
                  this.errorMessage ===
                  this.createBatchError.MAX_OCCURENCE_ERROR
                ) {
                  this.maxOccurenceError = true;
                  const data = {
                    maxOccurenceError: this.maxOccurenceError,
                    errMsg: this.errorMessage,
                  };
                  this.maxOccurenceErr.emit(data);
                } else if (
                  this.errorMessage ===
                  this.createBatchError.INVALID_MAX_OCCURENCES
                ) {
                  this.maxOccurenceError = true;
                  const data = {
                    maxOccurenceError: this.maxOccurenceError,
                    errMsg: this.errorMessage,
                  };
                  this.maxOccurenceErr.emit(data);
                }
              }
              this.batchService.hideLoader();
            },
            error: (e) => {
              console.log(e);
            },
          }),
      );
    }
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (
      changes?.recurring &&
      changes?.recurring.currentValue &&
      changes?.recurring.previousValue
    ) {
      let currentValue = changes?.recurring?.currentValue;
      let previousValue = changes?.recurring?.previousValue;

      if (
        this.valueChanged(
          currentValue?.from.toString(),
          previousValue?.from.toString(),
        ) ||
        this.valueChanged(
          currentValue?.recurringPattern?.repeatEvery,
          previousValue.recurringPattern?.repeatEvery,
        ) ||
        this.valueChanged(
          currentValue?.recurringPattern?.endAfterOccurrences,
          previousValue?.recurringPattern?.endAfterOccurrences,
        ) ||
        this.valueChanged(
          currentValue.recurringPattern?.repeatOn,
          previousValue?.recurringPattern?.repeatOn,
        ) ||
        this.valueChanged(
          currentValue?.recurringPattern?.endDate?.toString(),
          previousValue?.recurringPattern?.endDate?.toString(),
        ) ||
        this.valueChanged(
          currentValue?.to?.toString(),
          previousValue?.to?.toString(),
        ) ||
        this.valueChanged(
          currentValue?.recurringPattern?.to.toString(),
          previousValue?.recurringPattern?.to.toString(),
        )
      ) {
        this.changesSlotsSubject.next();
      }
    }
  }

  private valueChanged(currentValue: any, previousValue: any): boolean {
    if (currentValue instanceof Array) {
      if (currentValue.length !== this.previousRepeatOnValues) {
        this.previousRepeatOnValues = currentValue.length;
        return true;
      }
      return false;
    }
    return currentValue !== previousValue;
  }

  private openSnackBar(message: string) {
    this.snackbar.open(
      this.translate.instant(`GLOBAL.${message}`),
      this.translate.instant('OK'),
      {
        duration: 5000,
      },
    );
  }
}
