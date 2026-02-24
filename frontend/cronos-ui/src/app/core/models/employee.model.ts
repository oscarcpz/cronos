export interface EmployeeResponse {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
  phone: string | null;
  joinDate: string;
  leaveDate: string | null;
  isActive: boolean;
  dailyRate: number | null;
  companyCost: number | null;
  annualSalary: number | null;
  bonus: number | null;
  keycloakUserId: string | null;
  profitMarginAmount: number | null;
  profitMarginPct: number | null;
}

export interface EmployeeRequest {
  firstName: string;
  lastName: string;
  email: string;
  phone?: string;
  joinDate: string;
  leaveDate?: string;
  dailyRate?: number;
  companyCost?: number;
  annualSalary?: number;
  bonus?: number;
  keycloakUserId?: string;
}

export interface SalaryHistoryResponse {
  id: number;
  effectiveDate: string;
  dailyRate: number | null;
  annualSalary: number | null;
  companyCost: number | null;
  bonus: number | null;
  notes: string | null;
  createdAt: string;
}

export interface EmployeeProjectResponse {
  id: number;
  employeeId: number;
  employeeFullName: string;
  projectId: number;
  projectName: string;
  workOrder: string;
  startDate: string;
  endDate: string | null;
  role: string | null;
  isActive: boolean;
}
