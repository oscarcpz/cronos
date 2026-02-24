import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '@environments/environment';
import { SickLeaveRequest, SickLeaveResponse } from '../models';

@Injectable({
  providedIn: 'root'
})
export class SickLeaveService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${environment.apiUrl}/sick-leaves`;

  getAll(filters: {
    employeeId?: number;
    from?: string;
    to?: string;
    activeOnly?: boolean;
  }): Observable<SickLeaveResponse[]> {
    let params = new HttpParams();
    if (filters.employeeId) params = params.set('employeeId', filters.employeeId.toString());
    if (filters.from) params = params.set('from', filters.from);
    if (filters.to) params = params.set('to', filters.to);
    if (filters.activeOnly) params = params.set('activeOnly', 'true');
    return this.http.get<SickLeaveResponse[]>(this.baseUrl, { params });
  }

  create(request: SickLeaveRequest): Observable<SickLeaveResponse> {
    return this.http.post<SickLeaveResponse>(this.baseUrl, request);
  }

  update(id: number, request: SickLeaveRequest): Observable<SickLeaveResponse> {
    return this.http.put<SickLeaveResponse>(`${this.baseUrl}/${id}`, request);
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${id}`);
  }
}
