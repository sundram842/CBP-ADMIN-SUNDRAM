export class Confirmation {
  title!: string;

  acceptLabel!: string;

  rejectLabel!: string;

  checkCircle?: boolean;

  warningIcon?: boolean;
}
export class TermInput {
  id!: number;

  name?: string;

  reason?: string;
}

export class LocationType {
  id!: number;

  name!: string;

  code!: string;
}
export enum BatchCreateStep {
  LOCATION = 1,
  BATCH_DETAILS = 2,
  FREQUENCY = 3,
  SUMMARY = 4,
}
export class CodeInput {
  code!: string;

  bindInput(code: string) {
    this.code = code;
    return this;
  }
}
export enum TermStatus {
  INPROGRESS = 'inprogress',
  COMPLETED = 'completed',
  UPCOMIN = 'upcoming',
}
