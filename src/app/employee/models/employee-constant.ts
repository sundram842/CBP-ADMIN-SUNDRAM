export enum EmployeeRole {
  TENANT_INSTRUCTOR = 'tenant_instructor',
  TENANT_CUSTOMER = 'tenant_customer',
  TENANT_OPERATOR = 'tenant_operator',
  TECH_ADMIN = 'tech_admin',
  TENANT_ADMIN = 'tenant_admin',
}

export enum Status {
  ACTIVE = 'active',
  INACTIVE = 'inactive',
  DEACTIVATED = 'Deactivated',
  ACTIVATED = 'activated',
  ENABLE = 'enable',
  DISABLE = 'disable',
  REGISTER = 'register',
}

export enum FormStatus {
  UPDATE = 'Update',
  CREATE = 'Create',
}

export const titles = [
  { id: 1, title: 'Mr' },
  { id: 2, title: 'Ms' },
  { id: 3, title: 'Mrs' },
];

export enum AddEmployeeApiErrors {
  USER_MAILEXIST = 'error_user_email_already_exists_for_tenant',
  LOCATION_INVALID = 'error_location_is_invalid',
  INVALID_LOCATIONS = 'error_invalid_locations',
  INSTRUCTOR_CANNOT_CREATE = ' error_instructor_cannot_create_another_instructor',
  OPEARTOR_CANNOT_CREATE = 'error_operator_cannot_create_another_operator',
}
