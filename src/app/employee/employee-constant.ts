interface EmployeeRoleType {
  key: string;
  name: string;
}

interface StatusType {
  key: string;
  name: string;
}

export const EmployeeRoleDropDown: EmployeeRoleType[] = [
  { key: 'tenant_instructor', name: 'Instructor' },
  { key: 'tenant_operator', name: 'Operator' },
];

export const StatusDropDown: StatusType[] = [
  { key: 'active', name: 'Active' },
  { key: 'inactive', name: 'Inactive' },
  { key: 'register', name: 'Register' },
];
