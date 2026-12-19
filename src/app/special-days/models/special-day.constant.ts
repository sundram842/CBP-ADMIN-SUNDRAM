export enum SpecialDaySource {
  MANUAL = 'manual',
  SYSTEM = 'system',
}

export enum SpecialDayType {
  PUBLIC = 'public',
  NATIONAL = 'national',
  FEDERAL = 'federal',
}

export enum SpecialDayStatus {
  ACTIVE = 'active',
  INACTIVE = 'inactive',
}
export enum FormStatus {
  UPDATE = 'Update',
  CREATE = 'Create',
}

export enum DaySelection {
  MULTIPLE_DAYS = 'Multiple days',
  SINGLE_DAY = 'Single day',
}

export enum ConflictClassErrors {
  CONST_ERROR_LOCATIONID_NOT_VALID = 'LocationId not valid',
  CONST_ERROR_NO_CONFLICT_CLASSES_FOUND_WITH_SPECIAL_DAY = 'error_no_conflict_class_found_for_special_day',
  CONST_ERROR_NO_CONFLICT_BATCHES_FOUND_WITH_SPECIAL_DAY = 'error_no_batches_found_for_special_day',
}

export enum SpecialInfo {
  BATCH = 'class',
  BATCHES = 'classes',
  CLASS = 'batch',
  CLASSES = 'batches',
}

export class ConflictClassList {
  allLocations!: boolean;

  fromDate!: Date;

  toDate!: Date;

  batchId?: number;

  static BindForm(
    allLocations: boolean,
    fromDate: string,
    toDate: string,
    batchId?: number,
  ): ConflictClassList {
    const conflict = new ConflictClassList();
    conflict.allLocations = allLocations;
    if (toDate) {
      conflict.fromDate = new Date(fromDate);
      conflict.toDate = new Date(toDate);
    } else {
      conflict.fromDate = new Date(fromDate);
      conflict.toDate = new Date(fromDate);
    }
    conflict.batchId = batchId;

    return conflict;
  }
}
