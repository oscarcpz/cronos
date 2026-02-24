import { Component, OnInit, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CommonModule, CurrencyPipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ProjectService } from '../../../core/services/project.service';
import { NotificationService } from '../../../core/services/notification.service';
import { ProjectResponse } from '../../../core/models';
import { ProjectStatus } from '../../../core/models/project.model';
import { Page } from '../../../core/models/page.model';
import { KeycloakService } from 'keycloak-angular';

@Component({
  selector: 'app-project-list',
  standalone: true,
  imports: [RouterLink, CommonModule, FormsModule, CurrencyPipe],
  template: `
    <div class="page-header">
      <h1><i class="bi bi-folder2-open me-2"></i>Proyectos</h1>
      @if (canManage()) {
        <a routerLink="/proyectos/nuevo" class="btn btn-cronos-primary">
          <i class="bi bi-plus-lg me-1"></i>Nuevo proyecto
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
            <input type="text" class="form-control" placeholder="Nombre o work order..."
                   [(ngModel)]="searchTerm" (input)="onSearch()">
          </div>
        </div>
        <div class="col-md-3">
          <label class="form-label fw-semibold">Estado</label>
          <select class="form-select" [(ngModel)]="filterStatus" (change)="loadProjects()">
            <option value="">Todos</option>
            <option value="ABIERTO">Abiertos</option>
            <option value="CERRADO">Cerrados</option>
          </select>
        </div>
      </div>
    </div>

    <!-- Tabla -->
    <div class="cronos-card">
      @if (loading()) {
        <div class="loading-overlay"><div class="spinner-border text-primary"></div></div>
      } @else if (page()?.empty) {
        <div class="empty-state">
          <i class="bi bi-folder-x"></i>
          <p>No se encontraron proyectos</p>
        </div>
      } @else {
        <div class="table-responsive">
          <table class="cronos-table">
            <thead>
              <tr>
                <th>Nombre</th>
                <th>Work Order</th>
                <th>Inicio</th>
                <th>Fin</th>
                <th>Estado</th>
                <th>Facturación</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              @for (p of page()?.content; track p.id) {
                <tr>
                  <td>
                    <a [routerLink]="['/proyectos', p.id]" class="text-decoration-none fw-semibold">
                      {{ p.name }}
                    </a>
                  </td>
                  <td><code>{{ p.workOrder }}</code></td>
                  <td>{{ p.startDate }}</td>
                  <td>{{ p.endDate || '-' }}</td>
                  <td>
                    <span [class]="p.status === 'ABIERTO' ? 'badge-abierto' : 'badge-cerrado'">
                      {{ p.status }}
                    </span>
                  </td>
                  <td>{{ p.billingAmount ? (p.billingAmount | currency:'EUR') : '-' }}</td>
                  <td>
                    <div class="d-flex gap-2">
                      <a [routerLink]="['/proyectos', p.id]" class="btn btn-sm btn-outline-secondary">
                        <i class="bi bi-eye"></i>
                      </a>
                      @if (canManage() && p.status === 'ABIERTO') {
                        <a [routerLink]="['/proyectos', p.id, 'editar']"
                           class="btn btn-sm btn-outline-primary">
                          <i class="bi bi-pencil"></i>
                        </a>
                      }
                    </div>
                  </td>
                </tr>
              }
            </tbody>
          </table>
        </div>
      }
    </div>
  `
})
export class ProjectListComponent implements OnInit {
  private projectService = inject(ProjectService);
  private notification = inject(NotificationService);
  private keycloak = inject(KeycloakService);

  page = signal<Page<ProjectResponse> | null>(null);
  loading = signal(true);
  currentPage = signal(0);
  searchTerm = '';
  filterStatus = '';
  canManage = signal(false);

  private searchTimeout: ReturnType<typeof setTimeout> | null = null;

  ngOnInit(): void {
    this.canManage.set(
      this.keycloak.isUserInRole('ADMIN') || this.keycloak.isUserInRole('MANAGER')
    );
    this.loadProjects();
  }

  loadProjects(): void {
    this.loading.set(true);
    this.projectService.getAll(
      this.currentPage(), 20,
      this.searchTerm || undefined,
      this.filterStatus as ProjectStatus || undefined
    ).subscribe({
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
      this.loadProjects();
    }, 400);
  }
}
