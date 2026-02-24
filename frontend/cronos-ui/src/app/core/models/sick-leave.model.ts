export interface SickLeaveResponse {
  id: number;
  employeeId: number;
  employeeFullName: string;
  startDate: string;
  endDate: string | null;
  notes: string | null;
  createdAt: string;
}

export interface SickLeaveRequest {
  employeeId: number;
  startDate: string;
  endDate?: string;
  notes?: string;
}
