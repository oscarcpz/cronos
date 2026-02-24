import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '@environments/environment';
import { AppConfigItem, AppConfigRequest } from '../models';

@Injectable({
  providedIn: 'root'
})
export class ConfigService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${environment.apiUrl}/config`;

  getAll(): Observable<AppConfigItem[]> {
    return this.http.get<AppConfigItem[]>(this.baseUrl);
  }

  update(key: string, request: AppConfigRequest): Observable<AppConfigItem> {
    return this.http.put<AppConfigItem>(`${this.baseUrl}/${key}`, request);
  }
}
