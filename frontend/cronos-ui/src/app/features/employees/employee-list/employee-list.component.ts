import { Component, OnInit, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { EmployeeService } from '../../../core/services/employee.service';
import { NotificationService } from '../../../core/services/notification.service';
import { EmployeeResponse } from '../../../core/models';
import { Page } from '../../../core/models/page.model';
import { KeycloakService } from 'keycloak-angular';

@Component({
  selector: 'app-employee-list',
  standalone: true,
  imports: [RouterLink, CommonModule, FormsModule],
  template: `
    <div class="page-header">
      <h1><i class="bi bi-people me-2"></i>Empleados</h1>
      @if (isAdmin()) {
        <a routerLink="/empleados/nuevo" class="btn btn-cronos-primary">
          <i class="bi bi-plus-lg me-1"></i>Nuevo empleado
        </a>
      }
    </div>

    <!-- Filtros -->
    <div class="cronos-card mb-3">
      <div class="row g-3 align-items-end">
        <div class="col-md-6">
          <label class="form-label fw-semibold">Buscar</label>
          <div class="input-group">
            <span class="input-group-text"><i class="bi bi-search"></i></span>
            <input type="text" class="form-control" placeholder="Nombre, apellidos o email..."
                   [(ngModel)]="searchTerm" (input)="onSearch()">
          </div>
        </div>
        <div class="col-md-3">
          <label class="form-label fw-semibold">Estado</label>
          <select class="form-select" [(ngModel)]="filterActive" (change)="loadEmployees()">
            <option value="">Todos</option>
            <option value="true">Activos</option>
            <option value="false">Inactivos</option>
          </select>
        </div>
      </div>
    </div>

    <!-- Tabla -->
    <div class="cronos-card">
      @if (loading()) {
        <div class="loading-overlay">
          <div class="spinner-border text-primary"></div>
        </div>
      } @else if (page()?.empty) {
        <div class="empty-state">
          <i class="bi bi-people"></i>
          <p>No se encontraron empleados</p>
        </div>
      } @else {
        <div class="table-responsive">
          <table class="cronos-table">
            <thead>
              <tr>
                <th>Nombre</th>
                <th>Email</th>
                <th>Tarifa/día</th>
                <th>Margen anual</th>
                <th>Margen %</th>
                <th>Incorporación</th>
                <th>Estado</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              @for (emp of page()?.content; track emp.id) {
                <tr>
                  <td>
                    <a [routerLink]="['/empleados', emp.id]" class="text-decoration-none fw-semibold">
                      {{ emp.firstName }} {{ emp.lastName }}
                    </a>
                  </td>
                  <td>{{ emp.email }}</td>
                  <td>{{ emp.dailyRate ? (emp.dailyRate | number:'1.2-2') + ' €' : '-' }}</td>
                  <td [class.text-success]="emp.profitMarginAmount !== null && emp.profitMarginAmount! >= 0"
                      [class.text-danger]="emp.profitMarginAmount !== null && emp.profitMarginAmount! < 0">
                    {{ emp.profitMarginAmount !== null ? (emp.profitMarginAmount | number:'1.2-2') + ' €' : '-' }}
                  </td>
                  <td [class.text-success]="emp.profitMarginPct !== null && emp.profitMarginPct! >= 0"
                      [class.text-danger]="emp.profitMarginPct !== null && emp.profitMarginPct! < 0">
                    {{ emp.profitMarginPct !== null ? (emp.profitMarginPct | number:'1.1-1') + ' %' : '-' }}
                  </td>
                  <td>{{ emp.joinDate }}</td>
                  <td>
                    <span [class]="emp.isActive ? 'badge-activo' : 'badge-inactivo'">
                      {{ emp.isActive ? 'Activo' : 'Inactivo' }}
                    </span>
                  </td>
                  <td>
                    <div class="d-flex gap-2">
                      <a [routerLink]="['/empleados', emp.id]"
                         class="btn btn-sm btn-outline-secondary" title="Ver detalle">
                        <i class="bi bi-eye"></i>
                      </a>
                      @if (isAdmin()) {
                        <a [routerLink]="['/empleados', emp.id, 'editar']"
                           class="btn btn-sm btn-outline-primary" title="Editar">
                          <i class="bi bi-pencil"></i>
                        </a>
                        @if (emp.isActive) {
                          <button class="btn btn-sm btn-outline-danger" title="Desactivar"
                                  (click)="deactivate(emp)">
                            <i class="bi bi-person-x"></i>
                          </button>
                        }
                      }
                    </div>
                  </td>
                </tr>
              }
            </tbody>
          </table>
        </div>

        <!-- Paginación -->
        @if (page() && page()!.totalPages > 1) {
          <div class="cronos-pagination">
            <nav>
              <ul class="pagination pagination-sm mb-0">
                <li class="page-item" [class.disabled]="page()!.first">
                  <button class="page-link" (click)="changePage(currentPage() - 1)">Anterior</button>
                </li>
                @for (p of getPageNumbers(); track p) {
                  <li class="page-item" [class.active]="p === currentPage()">
                    <button class="page-link" (click)="changePage(p)">{{ p + 1 }}</button>
                  </li>
                }
                <li class="page-item" [class.disabled]="page()!.last">
                  <button class="page-link" (click)="changePage(currentPage() + 1)">Siguiente</button>
                </li>
              </ul>
            </nav>
          </div>
        }
      }
    </div>
  `
})
export class EmployeeListComponent implements OnInit {
  private employeeService = inject(EmployeeService);
  private notification = inject(NotificationService);
  private keycloak = inject(KeycloakService);

  page = signal<Page<EmployeeResponse> | null>(null);
  loading = signal(true);
  currentPage = signal(0);
  searchTerm = '';
  filterActive = '';

  isAdmin = signal(false);

  private searchTimeout: ReturnType<typeof setTimeout> | null = null;

  ngOnInit(): void {
    this.isAdmin.set(this.keycloak.isUserInRole('ADMIN'));
    this.loadEmployees();
  }

  loadEmployees(): void {
    this.loading.set(true);
    this.employeeService.getAll(this.currentPage(), 20, 'lastName', this.searchTerm || undefined)
      .subscribe({
        next: (data) => {
          this.page.set(data);
          this.loading.set(false);
        },
        error: () => this.loading.set(false)
      });
  }

  onSearch(): void {
    if (this.searchTimeout) clearTimeout(this.searchTimeout);
    this.searchTimeout = setTimeout(() => {
      this.currentPage.set(0);
      this.loadEmployees();
    }, 400);
  }

  changePage(page: number): void {
    if (page < 0 || page >= (this.page()?.totalPages ?? 1)) return;
    this.currentPage.set(page);
    this.loadEmployees();
  }

  getPageNumbers(): number[] {
    const total = this.page()?.totalPages ?? 0;
    return Array.from({ length: Math.min(total, 5) }, (_, i) => i);
  }

  deactivate(emp: EmployeeResponse): void {
    if (!confirm(`¿Desea desactivar a ${emp.firstName} ${emp.lastName}?`)) return;
    this.employeeService.deactivate(emp.id).subscribe({
      next: () => {
        this.notification.success('Empleado desactivado correctamente');
        this.loadEmployees();
      }
    });
  }
}
