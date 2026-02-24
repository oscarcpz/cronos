export interface BillingReportRequest {
  from: string;
  to: string;
  projectIds?: number[];
  employeeIds?: number[];
}

export interface BillingReportResponse {
  from: string;
  to: string;
  projects: ProjectBillingSummary[];
  totalCost: number;
  totalBillingAmount: number;
  margin: number;
}

export interface ProjectBillingSummary {
  projectId: number;
  projectName: string;
  workOrder: string;
  totalHours: number;
  totalCost: number;
  billingAmount: number | null;
  employees: EmployeeBillingSummary[];
}

export interface EmployeeBillingSummary {
  employeeId: number;
  employeeFullName: string;
  dailyRate: number | null;
  totalHours: number;
  totalCost: number;
}

export interface DashboardStatsResponse {
  activeEmployees: number;
  openProjects: number;
  closedProjects: number;
  hoursCurrentMonth: number;
  costCurrentMonth: number;
  projectProgress: ProjectProgressItem[];
}

export interface ProjectProgressItem {
  projectId: number;
  projectName: string;
  workOrder: string;
  totalHours: number;
  totalCost: number;
  billingAmount: number | null;
}
