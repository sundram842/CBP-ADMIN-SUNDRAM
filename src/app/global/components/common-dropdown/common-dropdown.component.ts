import {
  Component,
  EventEmitter,
  Input,
  OnDestroy,
  Output,
  SimpleChanges,
  ViewChild,
} from '@angular/core';
import { UntypedFormControl } from '@angular/forms';
import { MatLegacySelect as MatSelect } from '@angular/material/legacy-select';
import { ReplaySubject, Subject } from 'rxjs';
import { take, takeUntil } from 'rxjs/operators';
import { SubscriptionBase } from '../../utils/subscription-base';
// import { PaymentEvent } from 'src/app/transactions/models/transaction.model';
// import { HelperService } from '../../services/helper-service/helper.service';

@Component({
  selector: 'app-common-dropdown',
  templateUrl: './common-dropdown.component.html',
  styleUrls: ['./common-dropdown.component.scss'],
})
export class CommonDropDownComponent
  extends SubscriptionBase
  implements OnDestroy
{
  /** list of filterList */
  selected: boolean = true;

  isChecked: boolean = false;

  @Input() filterList: any[] = [];

  @Input() filterValue: any;

  @Input() filterKey: any;

  @Input() label: any;

  @Input() isMultiple: boolean = false;

  @Output() customEvent = new EventEmitter();

  defaultValue: any[] = [];

  public selectCtrl: UntypedFormControl = new UntypedFormControl('all');

  public listFilterCtrl: UntypedFormControl = new UntypedFormControl();

  public filteredList: ReplaySubject<any[]> = new ReplaySubject<any[]>(1);

  @ViewChild('singleSelect', { static: true }) singleSelect?: MatSelect;

  protected _onDestroy = new Subject<void>();

  ngOnChanges(changes: SimpleChanges) {
    if (changes && changes.isMultiple) {
      this.selectCtrl.setValue(this.defaultValue);
    }
    if (changes && changes.filterList) {
      this.filteredList.next(this.filterList?.slice());
      // listen for search field value changes
      this.dataSubs.push(
        this.listFilterCtrl.valueChanges
          .pipe(takeUntil(this._onDestroy))
          .subscribe(() => {
            this.filter();
          }),
      );
    }
  }

  onChange(selection: any) {
    if (selection == 'all') selection = '';
    this.customEvent.emit(selection);
  }

  // clearFilter() {
  //   this.helperService.getclearFilterDropdown().subscribe((response: any) => {
  //     this.selectCtrl = new UntypedFormControl('all');
  //   });
  // }

  ngAfterViewInit() {
    this.setInitialValue();
  }

  ngOnDestroy() {
    this._onDestroy.next();
    this._onDestroy.complete();
    this.clearDataSubs();
  }

  /**
   * Sets the initial value after the filteredList are loaded initially
   */
  protected setInitialValue() {
    this.dataSubs.push(
      this.filteredList
        .pipe(take(1), takeUntil(this._onDestroy))
        .subscribe(() => {
          // setting the compareWith property to a comparison function
          // triggers initializing the selection according to the initial value of
          // the form control (i.e. _initializeSelection())
          // this needs to be done after the filteredList are loaded initially
          // and after the mat-option elements are available
          if (this.singleSelect)
            this.singleSelect.compareWith = (a: any, b: any) =>
              a && b && a === b;
        }),
    );
  }

  protected filter() {
    if (!this.filterList) {
      return;
    }
    // get the search keyword
    let search = this.listFilterCtrl.value;
    if (!search) {
      this.filteredList.next(this.filterList.slice());
      return;
    } else {
      search = search.toLowerCase();
    }
    // filter the filterList
    this.filteredList.next(
      this.filterList.filter(
        (filterObject: any) =>
          filterObject[this.filterValue].toLowerCase().indexOf(search) > -1,
      ),
    );
  }

  getValue(element: any) {
    return element[this.filterKey];
  }

  getText(element: any) {
    return element[this.filterValue];
  }

  toggleSelectAll(selectAllValue: boolean) {
    this.dataSubs.push(
      this.filteredList
        .pipe(take(1), takeUntil(this._onDestroy))
        .subscribe((val) => {
          if (selectAllValue) {
            this.selectCtrl.patchValue(val);
            this.selectCtrl.setValue(val.map((item) => item[this.filterKey]));
            this.customEvent.emit(this.selectCtrl.value);
          } else {
            this.selectCtrl.patchValue([]);
            this.customEvent.emit(this.selectCtrl.value);
          }
        }),
    );
  }
}
