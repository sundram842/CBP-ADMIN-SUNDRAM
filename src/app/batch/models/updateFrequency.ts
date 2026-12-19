export class UpdateFrequency {
  override?: boolean;

  recurring?: boolean;

  from?: Date;

  to?: Date;

  recurringPattern?: Recurring;
  // recurringPattern?: {
  //   from: Date;
  //   to: Date;
  //   interval: number;
  //   neverEnd:boolean;
  //   endDate: Date;
  //   endAfterOccureences:string
  //   frequency: number;
  //   repeatEvery: number;
  // };

  static BindForm(body: any): UpdateFrequency {
    const updateFrequency = new UpdateFrequency();
    updateFrequency.override = body.override;
    updateFrequency.recurring = body.recurring;
    updateFrequency.from = body.from;
    updateFrequency.to = body.to;
    updateFrequency.recurringPattern = {
      from: body.from,
      to: body.to,
      interval: body.interval,
      neverEnd: body.neverEnd,
      endDate: body.endDate,
      endAfterOccureences: body.endAfterOccureences,
      frequency: body.frequency,
      repeatEvery: body.repeatEvery,
    };
    return updateFrequency;
  }
}

export class Recurring {
  from?: Date;

  to?: Date;

  interval?: number;

  neverEnd?: boolean;

  endDate?: Date;

  endAfterOccureences?: string;

  frequency?: number;

  repeatEvery?: number;
}
