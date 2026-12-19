export class ChangeClassInstructor {
  instructorId!: number;

  override!: boolean;

  static BindForm(id: number, override: boolean): ChangeClassInstructor {
    const instructor = new ChangeClassInstructor();
    instructor.instructorId = id;
    instructor.override = override;
    return instructor;
  }
}
