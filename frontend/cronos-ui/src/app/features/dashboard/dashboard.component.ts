import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule, CurrencyPipe, DecimalPipe } from '@angular/common';
import { NgChartsModule } from 'ng2-charts';
import { ChartConfiguration, ChartData } from 'chart.js';
import { ReportService } from '../../core/services/report.service';
import { DashboardStatsResponse } from '../../core/models';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, NgChartsModule, CurrencyPipe, DecimalPipe],
  template: `
    <div class="page-header">
      <h1><i class="bi bi-speedometer2 me-2"></i>Dashboard</h1>
      <span class="text-muted">Resumen general del sistema</span>
    </div>

    @if (loading()) {
      <div class="loading-overlay">
        <div class="spinner-border text-primary" role="status">
          <span class="visually-hidden">Cargando...</span>
        </div>
      </div>
    }

    @if (stats() && !loading()) {
      <!-- KPI Cards -->
      <div class="row g-3 mb-4">
        <div class="col-sm-6 col-xl-3">
          <div class="kpi-card d-flex justify-content-between align-items-center">
            <div>
              <div class="kpi-value">{{ stats()!.activeEmployees }}</div>
              <div class="kpi-label">Empleados activos</div>
            </div>
            <i class="bi bi-people kpi-icon text-primary"></i>
          </div>
        </div>
        <div class="col-sm-6 col-xl-3">
          <div class="kpi-card d-flex justify-content-between align-items-center">
            <div>
              <div class="kpi-value">{{ stats()!.openProjects }}</div>
              <div class="kpi-label">Proyectos abiertos</div>
            </div>
            <i class="bi bi-folder2-open kpi-icon text-success"></i>
          </div>
        </div>
        <div class="col-sm-6 col-xl-3">
          <div class="kpi-card d-flex justify-content-between align-items-center">
            <div>
              <div class="kpi-value">{{ stats()!.hoursCurrentMonth | number:'1.0-1' }}h</div>
              <div class="kpi-label">Horas este mes</div>
            </div>
            <i class="bi bi-clock kpi-icon text-info"></i>
          </div>
        </div>
        <div class="col-sm-6 col-xl-3">
          <div class="kpi-card d-flex justify-content-between align-items-center">
            <div>
              <div class="kpi-value">{{ stats()!.costCurrentMonth | currency:'EUR':'symbol':'1.0-0' }}</div>
              <div class="kpi-label">Coste este mes</div>
            </div>
            <i class="bi bi-currency-euro kpi-icon text-warning"></i>
          </div>
        </div>
      </div>

      <!-- Charts -->
      <div class="row g-3">
        <div class="col-lg-6">
          <div class="cronos-card">
            <h5 class="mb-3">Estado de proyectos</h5>
            <div style="height: 250px; position: relative;">
              <canvas baseChart
                [data]="projectStatusChartData()"
                [type]="'doughnut'"
                [options]="doughnutOptions">
              </canvas>
            </div>
          </div>
        </div>
        <div class="col-lg-6">
          <div class="cronos-card">
            <h5 class="mb-3">Proyectos activos - Horas y costes</h5>
            @if (stats()!.projectProgress.length === 0) {
              <div class="empty-state">
                <i class="bi bi-bar-chart"></i>
                <p>No hay datos de proyectos disponibles</p>
              </div>
            } @else {
              <div class="table-responsive">
                <table class="cronos-table">
                  <thead>
                    <tr>
                      <th>Proyecto</th>
                      <th>Work Order</th>
                      <th>Coste total</th>
                    </tr>
                  </thead>
                  <tbody>
                    @for (p of stats()!.projectProgress; track p.projectId) {
                      <tr>
                        <td>{{ p.projectName }}</td>
                        <td><code>{{ p.workOrder }}</code></td>
                        <td>{{ p.totalCost | currency:'EUR' }}</td>
                      </tr>
                    }
                  </tbody>
                </table>
              </div>
            }
          </div>
        </div>
      </div>
    }
  `
})
export class DashboardComponent implements OnInit {
  private reportService = inject(ReportService);

  stats = signal<DashboardStatsResponse | null>(null);
  loading = signal(true);

  doughnutOptions: ChartConfiguration['options'] = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { position: 'bottom' }
    }
  };

  projectStatusChartData = signal<ChartData<'doughnut'>>({
    labels: ['Abiertos', 'Cerrados'],
    datasets: [{
      data: [0, 0],
      backgroundColor: ['#16a34a', '#6b7280'],
      hoverBackgroundColor: ['#15803d', '#4b5563']
    }]
  });

  ngOnInit(): void {
    this.reportService.getDashboardStats().subscribe({
      next: (data) => {
        this.stats.set(data);
        this.projectStatusChartData.set({
          labels: ['Abiertos', 'Cerrados'],
          datasets: [{
            data: [data.openProjects, data.closedProjects],
            backgroundColor: ['#16a34a', '#6b7280'],
            hoverBackgroundColor: ['#15803d', '#4b5563']
          }]
        });
        this.loading.set(false);
      },
      error: () => this.loading.set(false)
    });
  }
}
