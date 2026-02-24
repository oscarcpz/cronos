import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '@environments/environment';
import { BillingReportRequest, BillingReportResponse, DashboardStatsResponse } from '../models';
import { saveAs } from 'file-saver';

@Injectable({
  providedIn: 'root'
})
export class ReportService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${environment.apiUrl}/reports`;

  getDashboardStats(): Observable<DashboardStatsResponse> {
    return this.http.get<DashboardStatsResponse>(`${this.baseUrl}/dashboard`);
  }

  generateBillingReport(request: BillingReportRequest): Observable<BillingReportResponse> {
    return this.http.post<BillingReportResponse>(`${this.baseUrl}/billing`, request);
  }

  exportToPdf(request: BillingReportRequest): Observable<Blob> {
    return this.http.post(`${this.baseUrl}/billing/export/pdf`, request, {
      responseType: 'blob'
    });
  }

  exportToExcel(request: BillingReportRequest): Observable<Blob> {
    return this.http.post(`${this.baseUrl}/billing/export/excel`, request, {
      responseType: 'blob'
    });
  }

  downloadBlob(blob: Blob, filename: string): void {
    saveAs(blob, filename);
  }
}
