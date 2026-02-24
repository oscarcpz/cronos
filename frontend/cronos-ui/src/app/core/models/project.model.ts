import { EmployeeProjectResponse } from './employee.model';

export type ProjectStatus = 'ABIERTO' | 'CERRADO';

export interface ProjectResponse {
  id: number;
  name: string;
  description: string | null;
  workOrder: string;
  startDate: string;
  endDate: string | null;
  status: ProjectStatus;
  billingAmount: number | null;
  assignedEmployees: EmployeeProjectResponse[];
}

export interface ProjectRequest {
  name: string;
  description?: string;
  workOrder: string;
  startDate: string;
  endDate?: string;
  status?: ProjectStatus;
  billingAmount?: number;
}

export interface AssignEmployeeRequest {
  employeeId: number;
  startDate: string;
  endDate?: string;
  role?: string;
}
