export enum FilterType {
  TextBox = 1,
  TextBoxWithAutoComplete = 2,
  SingleSelectDropDown = 3,
  SingleSelectDropDownWithSearch = 4,
  MultiSelectDropDown = 5,
  MultiSelectDropDownWithSearch = 6,
  DatePicker = 8,
  TimePicker = 9,
  DateTimePicker = 10,
}

export class DropDownInput {
  Data?: any[];

  Key!: string;

  Text!: string;
}

export class Filter {
  Name?: string;

  Type?: FilterType;

  DropDownInput!: DropDownInput;
}

export class FilterInput {
  FilterBy?: string;

  Value: any;

  constructor(hasMultiValues: boolean) {
    if (hasMultiValues) this.Value = [];
  }
}
