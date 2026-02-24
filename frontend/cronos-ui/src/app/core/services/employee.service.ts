import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '@environments/environment';
import { EmployeeRequest, EmployeeResponse, EmployeeProjectResponse, SalaryHistoryResponse } from '../models';
import { Page } from '../models/page.model';

@Injectable({
  providedIn: 'root'
})
export class EmployeeService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${environment.apiUrl}/employees`;

  getAll(page = 0, size = 20, sort = 'lastName', search?: string): Observable<Page<EmployeeResponse>> {
    let params = new HttpParams()
      .set('page', page.toString())
      .set('size', size.toString())
      .set('sort', sort);
    if (search) {
      params = params.set('search', search);
    }
    return this.http.get<Page<EmployeeResponse>>(this.baseUrl, { params });
  }

  getById(id: number): Observable<EmployeeResponse> {
    return this.http.get<EmployeeResponse>(`${this.baseUrl}/${id}`);
  }

  create(request: EmployeeRequest): Observable<EmployeeResponse> {
    return this.http.post<EmployeeResponse>(this.baseUrl, request);
  }

  update(id: number, request: EmployeeRequest): Observable<EmployeeResponse> {
    return this.http.put<EmployeeResponse>(`${this.baseUrl}/${id}`, request);
  }

  deactivate(id: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${id}`);
  }

  getSalaryHistory(id: number): Observable<SalaryHistoryResponse[]> {
    return this.http.get<SalaryHistoryResponse[]>(`${this.baseUrl}/${id}/salary-history`);
  }

  getProjects(id: number): Observable<EmployeeProjectResponse[]> {
    return this.http.get<EmployeeProjectResponse[]>(`${this.baseUrl}/${id}/projects`);
  }
}
