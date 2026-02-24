import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '@environments/environment';
import { VacationRequest, VacationResponse } from '../models';
import { VacationType } from '../models/vacation.model';

@Injectable({
  providedIn: 'root'
})
export class VacationService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${environment.apiUrl}/vacations`;

  getAll(filters: {
    employeeId?: number;
    from?: string;
    to?: string;
    type?: VacationType;
  }): Observable<VacationResponse[]> {
    let params = new HttpParams();
    if (filters.employeeId) params = params.set('employeeId', filters.employeeId.toString());
    if (filters.from) params = params.set('from', filters.from);
    if (filters.to) params = params.set('to', filters.to);
    if (filters.type) params = params.set('type', filters.type);
    return this.http.get<VacationResponse[]>(this.baseUrl, { params });
  }

  create(request: VacationRequest): Observable<VacationResponse> {
    return this.http.post<VacationResponse>(this.baseUrl, request);
  }

  update(id: number, request: VacationRequest): Observable<VacationResponse> {
    return this.http.put<VacationResponse>(`${this.baseUrl}/${id}`, request);
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${id}`);
  }
}
