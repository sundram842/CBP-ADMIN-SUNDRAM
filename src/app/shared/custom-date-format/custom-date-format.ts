export const MY_FORMATS = {
  parse: {
    dateInput: 'MMM DD, YYYY',
  },
  display: {
    dateInput: 'MMM DD, YYYY',
    monthYearLabel: 'MMM YYYY',
    dateA11yLabel: 'MMM DD, YYYY',
    monthYearA11yLabel: 'MMMM YYYY',
  },
};
export class ValidateRange {
  validateDateRange(value: Date) {
    let maxDate;
    maxDate = new Date(value);
    maxDate.setMonth(new Date(value).getMonth() + 6);
    // if (maxDate >= new Date()) {
    // maxDate = endDate;
    // }
    return maxDate;
  }
}
