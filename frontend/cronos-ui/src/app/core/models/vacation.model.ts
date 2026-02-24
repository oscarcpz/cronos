export type VacationType = 'VACACIONES' | 'FESTIVO' | 'PERMISO';

export interface VacationResponse {
  id: number;
  employeeId: number;
  employeeFullName: string;
  type: VacationType;
  startDate: string;
  endDate: string;
  notes: string | null;
  createdAt: string;
}

export interface VacationRequest {
  employeeId: number;
  type: VacationType;
  startDate: string;
  endDate: string;
  notes?: string;
}
