export class CreateTerm {
  code!: string;

  title!: string;

  description!: string;

  payCycle?: number;

  from!: Date;

  to!: Date;

  recurring!: boolean;

  static BindForm(body: any, payCycle: number): CreateTerm {
    const updateTerm = new CreateTerm();
    updateTerm.description = body.notes;
    updateTerm.title = body.title;
    updateTerm.payCycle = payCycle;
    return updateTerm;
  }

  static BindFormData(body: any): CreateTerm {
    const createTerm = new CreateTerm();
    createTerm.description = body.notes;
    createTerm.title = body.title;
    createTerm.from = body.startDate;
    createTerm.to = body.endDate;
    createTerm.payCycle = body.payCycle.id;
    createTerm.recurring = body.recurring;

    return createTerm;
  }
}
