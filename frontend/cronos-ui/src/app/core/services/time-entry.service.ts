import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '@environments/environment';
import { TimeEntryRequest, TimeEntryResponse } from '../models';

@Injectable({
  providedIn: 'root'
})
export class TimeEntryService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${environment.apiUrl}/time-entries`;

  getAll(filters: {
    employeeId?: number;
    projectId?: number;
    from?: string;
    to?: string;
  }): Observable<TimeEntryResponse[]> {
    let params = new HttpParams();
    if (filters.employeeId) params = params.set('employeeId', filters.employeeId.toString());
    if (filters.projectId) params = params.set('projectId', filters.projectId.toString());
    if (filters.from) params = params.set('from', filters.from);
    if (filters.to) params = params.set('to', filters.to);
    return this.http.get<TimeEntryResponse[]>(this.baseUrl, { params });
  }

  create(request: TimeEntryRequest): Observable<TimeEntryResponse> {
    return this.http.post<TimeEntryResponse>(this.baseUrl, request);
  }

  update(id: number, request: TimeEntryRequest): Observable<TimeEntryResponse> {
    return this.http.put<TimeEntryResponse>(`${this.baseUrl}/${id}`, request);
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${id}`);
  }
}
