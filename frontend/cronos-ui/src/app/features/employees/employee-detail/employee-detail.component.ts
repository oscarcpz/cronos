import { Component, OnInit, inject, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { CommonModule, CurrencyPipe } from '@angular/common';
import { EmployeeService } from '../../../core/services/employee.service';
import { EmployeeResponse, SalaryHistoryResponse, EmployeeProjectResponse } from '../../../core/models';

@Component({
  selector: 'app-employee-detail',
  standalone: true,
  imports: [RouterLink, CommonModule, CurrencyPipe],
  template: `
    <div class="page-header">
      <div>
        <a routerLink="/empleados" class="text-muted text-decoration-none small">
          <i class="bi bi-arrow-left me-1"></i>Empleados
        </a>
        <h1 class="mb-0 mt-1">
          @if (employee()) {
            {{ employee()!.firstName }} {{ employee()!.lastName }}
          }
        </h1>
      </div>
      @if (employee()) {
        <a [routerLink]="['/empleados', employee()!.id, 'editar']" class="btn btn-cronos-primary">
          <i class="bi bi-pencil me-1"></i>Editar
        </a>
      }
    </div>

    @if (loading()) {
      <div class="loading-overlay"><div class="spinner-border text-primary"></div></div>
    }

    @if (employee() && !loading()) {
      <!-- Info básica -->
      <div class="row g-3 mb-3">
        <div class="col-lg-6">
          <div class="cronos-card">
            <h5 class="mb-3">Información personal</h5>
            <dl class="row mb-0">
              <dt class="col-sm-5 text-muted">Email</dt>
              <dd class="col-sm-7">{{ employee()!.email }}</dd>
              <dt class="col-sm-5 text-muted">Teléfono</dt>
              <dd class="col-sm-7">{{ employee()!.phone || '-' }}</dd>
              <dt class="col-sm-5 text-muted">Incorporación</dt>
              <dd class="col-sm-7">{{ employee()!.joinDate }}</dd>
              <dt class="col-sm-5 text-muted">Baja</dt>
              <dd class="col-sm-7">{{ employee()!.leaveDate || '-' }}</dd>
              <dt class="col-sm-5 text-muted">Estado</dt>
              <dd class="col-sm-7">
                <span [class]="employee()!.isActive ? 'badge-activo' : 'badge-inactivo'">
                  {{ employee()!.isActive ? 'Activo' : 'Inactivo' }}
                </span>
              </dd>
            </dl>
          </div>
        </div>
        <div class="col-lg-6">
          <div class="cronos-card">
            <h5 class="mb-3">Información salarial</h5>
            <dl class="row mb-0">
              <dt class="col-sm-6 text-muted">Tarifa diaria</dt>
              <dd class="col-sm-6">{{ employee()!.dailyRate | currency:'EUR' }}</dd>
              <dt class="col-sm-6 text-muted">Coste empresa</dt>
              <dd class="col-sm-6">{{ employee()!.companyCost | currency:'EUR' }}</dd>
              <dt class="col-sm-6 text-muted">Salario anual</dt>
              <dd class="col-sm-6">{{ employee()!.annualSalary | currency:'EUR' }}</dd>
              <dt class="col-sm-6 text-muted">Bonus</dt>
              <dd class="col-sm-6">{{ employee()!.bonus | currency:'EUR' }}</dd>
            </dl>
          </div>
        </div>
      </div>

      <!-- Tabs -->
      <div class="cronos-card">
        <ul class="nav nav-tabs mb-3">
          <li class="nav-item">
            <button class="nav-link" [class.active]="activeTab() === 'projects'"
                    (click)="activeTab.set('projects')">
              <i class="bi bi-folder me-1"></i>Proyectos
            </button>
          </li>
          <li class="nav-item">
            <button class="nav-link" [class.active]="activeTab() === 'salary'"
                    (click)="loadSalaryHistory(); activeTab.set('salary')">
              <i class="bi bi-cash-stack me-1"></i>Historial salarial
            </button>
          </li>
        </ul>

        @if (activeTab() === 'projects') {
          @if (projects().length === 0) {
            <div class="empty-state">
              <i class="bi bi-folder-x"></i>
              <p>No tiene proyectos asignados</p>
            </div>
          } @else {
            <table class="cronos-table">
              <thead>
                <tr>
                  <th>Proyecto</th>
                  <th>Work Order</th>
                  <th>Rol</th>
                  <th>Desde</th>
                  <th>Hasta</th>
                  <th>Estado</th>
                </tr>
              </thead>
              <tbody>
                @for (ep of projects(); track ep.id) {
                  <tr>
                    <td>
                      <a [routerLink]="['/proyectos', ep.projectId]" class="text-decoration-none">
                        {{ ep.projectName }}
                      </a>
                    </td>
                    <td><code>{{ ep.workOrder }}</code></td>
                    <td>{{ ep.role || '-' }}</td>
                    <td>{{ ep.startDate }}</td>
                    <td>{{ ep.endDate || '-' }}</td>
                    <td>
                      <span [class]="ep.isActive ? 'badge-activo' : 'badge-inactivo'">
                        {{ ep.isActive ? 'Activo' : 'Finalizado' }}
                      </span>
                    </td>
                  </tr>
                }
              </tbody>
            </table>
          }
        }

        @if (activeTab() === 'salary') {
          @if (salaryHistory().length === 0) {
            <div class="empty-state">
              <i class="bi bi-cash-stack"></i>
              <p>No hay historial salarial disponible</p>
            </div>
          } @else {
            <table class="cronos-table">
              <thead>
                <tr>
                  <th>Fecha efectiva</th>
                  <th>Tarifa diaria</th>
                  <th>Salario anual</th>
                  <th>Coste empresa</th>
                  <th>Bonus</th>
                  <th>Notas</th>
                </tr>
              </thead>
              <tbody>
                @for (sh of salaryHistory(); track sh.id) {
                  <tr>
                    <td>{{ sh.effectiveDate }}</td>
                    <td>{{ sh.dailyRate | currency:'EUR' }}</td>
                    <td>{{ sh.annualSalary | currency:'EUR' }}</td>
                    <td>{{ sh.companyCost | currency:'EUR' }}</td>
                    <td>{{ sh.bonus | currency:'EUR' }}</td>
                    <td>{{ sh.notes || '-' }}</td>
                  </tr>
                }
              </tbody>
            </table>
          }
        }
      </div>
    }
  `
})
export class EmployeeDetailComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private employeeService = inject(EmployeeService);

  employee = signal<EmployeeResponse | null>(null);
  loading = signal(true);
  activeTab = signal<'projects' | 'salary'>('projects');
  projects = signal<EmployeeProjectResponse[]>([]);
  salaryHistory = signal<SalaryHistoryResponse[]>([]);

  ngOnInit(): void {
    const id = +(this.route.snapshot.paramMap.get('id') ?? 0);
    this.employeeService.getById(id).subscribe({
      next: (emp) => {
        this.employee.set(emp);
        this.loading.set(false);
      },
      error: () => this.loading.set(false)
    });
    this.employeeService.getProjects(id).subscribe(p => this.projects.set(p));
  }

  loadSalaryHistory(): void {
    if (this.salaryHistory().length > 0) return;
    const id = this.employee()?.id;
    if (id) {
      this.employeeService.getSalaryHistory(id).subscribe(sh => this.salaryHistory.set(sh));
    }
  }
}
