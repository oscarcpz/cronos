export interface TimeEntryResponse {
  id: number;
  employeeId: number;
  employeeFullName: string;
  projectId: number;
  projectName: string;
  workOrder: string;
  entryDate: string;
  hours: number;
  notes: string | null;
  createdAt: string;
}

export interface TimeEntryRequest {
  employeeId: number;
  projectId: number;
  entryDate: string;
  hours: number;
  notes?: string;
}
