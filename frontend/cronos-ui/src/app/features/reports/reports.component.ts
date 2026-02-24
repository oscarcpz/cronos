import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule, CurrencyPipe, DecimalPipe } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { ReportService } from '../../core/services/report.service';
import { ProjectService } from '../../core/services/project.service';
import { EmployeeService } from '../../core/services/employee.service';
import { NotificationService } from '../../core/services/notification.service';
import { BillingReportResponse, ProjectResponse, EmployeeResponse } from '../../core/models';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-reports',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, FormsModule, CurrencyPipe, DecimalPipe],
  template: `
    <div class="page-header">
      <h1><i class="bi bi-receipt me-2"></i>Facturación y Reportes</h1>
    </div>

    <!-- Filtros -->
    <div class="cronos-card mb-3">
      <h5 class="mb-3">Parámetros del informe</h5>
      <form [formGroup]="filterForm" (ngSubmit)="generateReport()">
        <div class="row g-3 align-items-end">
          <div class="col-md-3">
            <label class="form-label fw-semibold">Desde *</label>
            <input type="date" class="form-control" formControlName="from">
          </div>
          <div class="col-md-3">
            <label class="form-label fw-semibold">Hasta *</label>
            <input type="date" class="form-control" formControlName="to">
          </div>
          <div class="col-md-4">
            <label class="form-label fw-semibold">Filtrar por proyectos</label>
            <select class="form-select" [(ngModel)]="selectedProjects" [ngModelOptions]="{standalone: true}"
                    multiple style="height: 80px;">
              @for (p of projects(); track p.id) {
                <option [value]="p.id">{{ p.name }}</option>
              }
            </select>
            <div class="form-text">Ctrl+click para seleccionar varios</div>
          </div>
          <div class="col-md-2 d-flex flex-column gap-2">
            <button type="submit" class="btn btn-cronos-primary" [disabled]="generating()">
              @if (generating()) {
                <span class="spinner-border spinner-border-sm me-2"></span>
              }
              <i class="bi bi-calculator me-1"></i>Generar
            </button>
            @if (report()) {
              <button type="button" class="btn btn-outline-success" (click)="exportExcel()">
                <i class="bi bi-file-earmark-excel me-1"></i>Excel
              </button>
              <button type="button" class="btn btn-outline-danger" (click)="exportPdf()">
                <i class="bi bi-file-earmark-pdf me-1"></i>PDF
              </button>
            }
          </div>
        </div>
      </form>
    </div>

    <!-- Resumen total -->
    @if (report()) {
      <div class="row g-3 mb-3">
        <div class="col-sm-4">
          <div class="kpi-card text-center">
            <div class="kpi-value">{{ report()!.totalCost | currency:'EUR':'symbol':'1.0-0' }}</div>
            <div class="kpi-label">Coste total empleados</div>
          </div>
        </div>
        <div class="col-sm-4">
          <div class="kpi-card text-center">
            <div class="kpi-value">{{ report()!.totalBillingAmount | currency:'EUR':'symbol':'1.0-0' }}</div>
            <div class="kpi-label">Total a facturar</div>
          </div>
        </div>
        <div class="col-sm-4">
          <div class="kpi-card text-center">
            <div class="kpi-value" [class.text-success]="report()!.margin >= 0"
                 [class.text-danger]="report()!.margin < 0">
              {{ report()!.margin | currency:'EUR':'symbol':'1.0-0' }}
            </div>
            <div class="kpi-label">Margen</div>
          </div>
        </div>
      </div>

      <!-- Detalle por proyecto -->
      @for (project of report()!.projects; track project.projectId) {
        <div class="cronos-card mb-3">
          <div class="d-flex justify-content-between align-items-start mb-3">
            <div>
              <h5 class="mb-0">{{ project.projectName }}</h5>
              <code class="text-muted">{{ project.workOrder }}</code>
            </div>
            <div class="text-end">
              <div class="fw-bold">Coste: {{ project.totalCost | currency:'EUR' }}</div>
              <div class="text-muted small">
                Facturación: {{ project.billingAmount ? (project.billingAmount | currency:'EUR') : 'Sin definir' }}
              </div>
              <div class="fw-bold" [class.text-success]="(project.billingAmount || 0) >= project.totalCost"
                   [class.text-danger]="(project.billingAmount || 0) < project.totalCost">
                Margen: {{ ((project.billingAmount || 0) - project.totalCost) | currency:'EUR' }}
              </div>
            </div>
          </div>

          <table class="cronos-table">
            <thead>
              <tr>
                <th>Empleado</th>
                <th>Tarifa/día (€)</th>
                <th>Horas</th>
                <th>Coste</th>
              </tr>
            </thead>
            <tbody>
              @for (emp of project.employees; track emp.employeeId) {
                <tr>
                  <td>{{ emp.employeeFullName }}</td>
                  <td>{{ emp.dailyRate ? (emp.dailyRate | currency:'EUR') : '-' }}</td>
                  <td>{{ emp.totalHours | number:'1.1-2' }}h</td>
                  <td class="fw-semibold">{{ emp.totalCost | currency:'EUR' }}</td>
                </tr>
              }
            </tbody>
            <tfoot>
              <tr class="fw-bold bg-light">
                <td colspan="2">Total proyecto</td>
                <td>{{ project.totalHours | number:'1.1-2' }}h</td>
                <td>{{ project.totalCost | currency:'EUR' }}</td>
              </tr>
            </tfoot>
          </table>
        </div>
      }
    } @else if (!generating()) {
      <div class="empty-state cronos-card">
        <i class="bi bi-calculator"></i>
        <p>Selecciona un período y genera el informe de facturación</p>
      </div>
    }
  `
})
export class ReportsComponent implements OnInit {
  private reportService = inject(ReportService);
  private projectService = inject(ProjectService);
  private notification = inject(NotificationService);
  private fb = inject(FormBuilder);

  report = signal<BillingReportResponse | null>(null);
  projects = signal<ProjectResponse[]>([]);
  generating = signal(false);
  selectedProjects: number[] = [];

  filterForm = this.fb.group({
    from: [new Date(new Date().setDate(1)).toISOString().split('T')[0], Validators.required],
    to: [new Date().toISOString().split('T')[0], Validators.required]
  });

  ngOnInit(): void {
    this.projectService.getAll(0, 200).subscribe(p => this.projects.set(p.content));
  }

  generateReport(): void {
    if (this.filterForm.invalid) return;
    this.generating.set(true);

    const request = {
      from: this.filterForm.value.from!,
      to: this.filterForm.value.to!,
      projectIds: this.selectedProjects.length > 0 ? this.selectedProjects : undefined
    };

    this.reportService.generateBillingReport(request).subscribe({
      next: (data) => {
        this.report.set(data);
        this.generating.set(false);
        if (data.projects.length === 0) {
          this.notification.info('No hay datos para el período seleccionado');
        }
      },
      error: () => this.generating.set(false)
    });
  }

  exportExcel(): void {
    const request = {
      from: this.filterForm.value.from!,
      to: this.filterForm.value.to!,
      projectIds: this.selectedProjects.length > 0 ? this.selectedProjects : undefined
    };
    this.reportService.exportToExcel(request).subscribe(blob => {
      this.reportService.downloadBlob(blob,
        `facturacion_${request.from}_${request.to}.xlsx`);
    });
  }

  exportPdf(): void {
    const request = {
      from: this.filterForm.value.from!,
      to: this.filterForm.value.to!,
      projectIds: this.selectedProjects.length > 0 ? this.selectedProjects : undefined
    };
    this.reportService.exportToPdf(request).subscribe(blob => {
      this.reportService.downloadBlob(blob,
        `facturacion_${request.from}_${request.to}.pdf`);
    });
  }
}
