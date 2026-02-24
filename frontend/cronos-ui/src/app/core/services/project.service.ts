import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '@environments/environment';
import { AssignEmployeeRequest, EmployeeProjectResponse, ProjectRequest, ProjectResponse } from '../models';
import { ProjectStatus } from '../models/project.model';
import { Page } from '../models/page.model';

@Injectable({
  providedIn: 'root'
})
export class ProjectService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${environment.apiUrl}/projects`;

  getAll(page = 0, size = 20, search?: string, status?: ProjectStatus): Observable<Page<ProjectResponse>> {
    let params = new HttpParams()
      .set('page', page.toString())
      .set('size', size.toString());
    if (search) params = params.set('search', search);
    if (status) params = params.set('status', status);
    return this.http.get<Page<ProjectResponse>>(this.baseUrl, { params });
  }

  getById(id: number): Observable<ProjectResponse> {
    return this.http.get<ProjectResponse>(`${this.baseUrl}/${id}`);
  }

  create(request: ProjectRequest): Observable<ProjectResponse> {
    return this.http.post<ProjectResponse>(this.baseUrl, request);
  }

  update(id: number, request: ProjectRequest): Observable<ProjectResponse> {
    return this.http.put<ProjectResponse>(`${this.baseUrl}/${id}`, request);
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${id}`);
  }

  close(id: number, billingAmount: number): Observable<ProjectResponse> {
    return this.http.post<ProjectResponse>(`${this.baseUrl}/${id}/close`, { billingAmount });
  }

  assignEmployee(projectId: number, request: AssignEmployeeRequest): Observable<EmployeeProjectResponse> {
    return this.http.post<EmployeeProjectResponse>(`${this.baseUrl}/${projectId}/employees`, request);
  }

  unassignEmployee(projectId: number, employeeId: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${projectId}/employees/${employeeId}`);
  }

  getAssignedEmployees(projectId: number): Observable<EmployeeProjectResponse[]> {
    return this.http.get<EmployeeProjectResponse[]>(`${this.baseUrl}/${projectId}/employees`);
  }
}
