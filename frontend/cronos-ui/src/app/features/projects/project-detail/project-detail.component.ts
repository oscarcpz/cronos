import { Component, OnInit, inject, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { CommonModule, CurrencyPipe } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { ProjectService } from '../../../core/services/project.service';
import { EmployeeService } from '../../../core/services/employee.service';
import { NotificationService } from '../../../core/services/notification.service';
import { ProjectResponse, EmployeeProjectResponse, EmployeeResponse } from '../../../core/models';
import { KeycloakService } from 'keycloak-angular';

@Component({
  selector: 'app-project-detail',
  standalone: true,
  imports: [RouterLink, CommonModule, CurrencyPipe, ReactiveFormsModule],
  template: `
    <div class="page-header">
      <div>
        <a routerLink="/proyectos" class="text-muted text-decoration-none small">
          <i class="bi bi-arrow-left me-1"></i>Proyectos
        </a>
        <h1 class="mb-0 mt-1">
          @if (project()) { {{ project()!.name }} }
        </h1>
      </div>
      <div class="d-flex gap-2">
        @if (project() && project()!.status === 'ABIERTO' && canManage()) {
          <a [routerLink]="['/proyectos', project()!.id, 'editar']" class="btn btn-outline-primary">
            <i class="bi bi-pencil me-1"></i>Editar
          </a>
          <button class="btn btn-outline-danger" (click)="showCloseModal = true">
            <i class="bi bi-x-circle me-1"></i>Cerrar proyecto
          </button>
        }
      </div>
    </div>

    @if (project() && !loading()) {
      <div class="row g-3 mb-3">
        <div class="col-lg-8">
          <div class="cronos-card">
            <div class="row">
              <div class="col-sm-6">
                <p class="text-muted small mb-1">Work Order</p>
                <p class="fw-semibold"><code>{{ project()!.workOrder }}</code></p>
              </div>
              <div class="col-sm-6">
                <p class="text-muted small mb-1">Estado</p>
                <span [class]="project()!.status === 'ABIERTO' ? 'badge-abierto' : 'badge-cerrado'">
                  {{ project()!.status }}
                </span>
              </div>
              <div class="col-sm-6 mt-2">
                <p class="text-muted small mb-1">Fecha de inicio</p>
                <p>{{ project()!.startDate }}</p>
              </div>
              <div class="col-sm-6 mt-2">
                <p class="text-muted small mb-1">Fecha de fin</p>
                <p>{{ project()!.endDate || '-' }}</p>
              </div>
              @if (project()!.description) {
                <div class="col-12 mt-2">
                  <p class="text-muted small mb-1">Descripción</p>
                  <p>{{ project()!.description }}</p>
                </div>
              }
            </div>
          </div>
        </div>
        <div class="col-lg-4">
          <div class="cronos-card text-center">
            <p class="text-muted small mb-1">Importe a facturar</p>
            <div class="kpi-value">
              {{ project()!.billingAmount ? (project()!.billingAmount | currency:'EUR') : 'Sin definir' }}
            </div>
          </div>
        </div>
      </div>

      <!-- Empleados asignados -->
      <div class="cronos-card">
        <div class="d-flex justify-content-between align-items-center mb-3">
          <h5 class="mb-0">Empleados asignados</h5>
          @if (canManage() && project()!.status === 'ABIERTO') {
            <button class="btn btn-sm btn-cronos-primary" (click)="showAssignModal = true">
              <i class="bi bi-person-plus me-1"></i>Asignar empleado
            </button>
          }
        </div>

        @if (project()!.assignedEmployees.length === 0) {
          <div class="empty-state">
            <i class="bi bi-people"></i>
            <p>No hay empleados asignados a este proyecto</p>
          </div>
        } @else {
          <table class="cronos-table">
            <thead>
              <tr>
                <th>Empleado</th>
                <th>Rol</th>
                <th>Desde</th>
                <th>Hasta</th>
                <th>Estado</th>
                @if (canManage()) { <th>Acciones</th> }
              </tr>
            </thead>
            <tbody>
              @for (ep of project()!.assignedEmployees; track ep.id) {
                <tr>
                  <td>
                    <a [routerLink]="['/empleados', ep.employeeId]" class="text-decoration-none">
                      {{ ep.employeeFullName }}
                    </a>
                  </td>
                  <td>{{ ep.role || '-' }}</td>
                  <td>{{ ep.startDate }}</td>
                  <td>{{ ep.endDate || '-' }}</td>
                  <td>
                    <span [class]="ep.isActive ? 'badge-activo' : 'badge-inactivo'">
                      {{ ep.isActive ? 'Activo' : 'Finalizado' }}
                    </span>
                  </td>
                  @if (canManage()) {
                    <td>
                      @if (ep.isActive) {
                        <button class="btn btn-sm btn-outline-danger"
                                (click)="unassignEmployee(ep)">
                          <i class="bi bi-person-dash"></i>
                        </button>
                      }
                    </td>
                  }
                </tr>
              }
            </tbody>
          </table>
        }
      </div>
    }

    <!-- Modal Asignar Empleado -->
    @if (showAssignModal) {
      <div class="modal-backdrop" (click)="showAssignModal = false"></div>
      <div class="modal-dialog-custom">
        <div class="cronos-card">
          <h5 class="mb-3">Asignar empleado al proyecto</h5>
          <form [formGroup]="assignForm" (ngSubmit)="assignEmployee()">
            <div class="mb-3">
              <label class="form-label fw-semibold">Empleado *</label>
              <select class="form-select" formControlName="employeeId">
                <option value="">Seleccionar empleado...</option>
                @for (emp of availableEmployees(); track emp.id) {
                  <option [value]="emp.id">{{ emp.firstName }} {{ emp.lastName }}</option>
                }
              </select>
            </div>
            <div class="row g-3">
              <div class="col-6">
                <label class="form-label fw-semibold">Fecha inicio *</label>
                <input type="date" class="form-control" formControlName="startDate">
              </div>
              <div class="col-6">
                <label class="form-label fw-semibold">Fecha fin</label>
                <input type="date" class="form-control" formControlName="endDate">
              </div>
            </div>
            <div class="mt-3">
              <label class="form-label fw-semibold">Rol en el proyecto</label>
              <input type="text" class="form-control" formControlName="role" placeholder="Ej: Desarrollador">
            </div>
            <div class="mt-3 d-flex gap-2">
              <button type="submit" class="btn btn-cronos-primary">Asignar</button>
              <button type="button" class="btn btn-outline-secondary"
                      (click)="showAssignModal = false">Cancelar</button>
            </div>
          </form>
        </div>
      </div>
    }
  `,
  styles: [`
    .modal-backdrop {
      position: fixed; inset: 0; background: rgba(0,0,0,0.5); z-index: 1040;
    }
    .modal-dialog-custom {
      position: fixed; top: 50%; left: 50%; transform: translate(-50%, -50%);
      width: min(500px, 90vw); z-index: 1050;
    }
  `]
})
export class ProjectDetailComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private projectService = inject(ProjectService);
  private employeeService = inject(EmployeeService);
  private notification = inject(NotificationService);
  private keycloak = inject(KeycloakService);
  private fb = inject(FormBuilder);

  project = signal<ProjectResponse | null>(null);
  loading = signal(true);
  availableEmployees = signal<EmployeeResponse[]>([]);
  canManage = signal(false);
  showAssignModal = false;
  showCloseModal = false;

  assignForm = this.fb.group({
    employeeId: ['', Validators.required],
    startDate: ['', Validators.required],
    endDate: [''],
    role: ['']
  });

  ngOnInit(): void {
    this.canManage.set(
      this.keycloak.isUserInRole('ADMIN') || this.keycloak.isUserInRole('MANAGER')
    );
    const id = +(this.route.snapshot.paramMap.get('id') ?? 0);
    this.loadProject(id);
    this.employeeService.getAll(0, 100).subscribe(p => this.availableEmployees.set(p.content));
  }

  loadProject(id: number): void {
    this.projectService.getById(id).subscribe({
      next: (p) => { this.project.set(p); this.loading.set(false); },
      error: () => this.loading.set(false)
    });
  }

  assignEmployee(): void {
    if (this.assignForm.invalid) return;
    const projectId = this.project()!.id;
    const req = {
      employeeId: +this.assignForm.value.employeeId!,
      startDate: this.assignForm.value.startDate!,
      endDate: this.assignForm.value.endDate || undefined,
      role: this.assignForm.value.role || undefined
    };

    this.projectService.assignEmployee(projectId, req).subscribe({
      next: () => {
        this.notification.success('Empleado asignado correctamente');
        this.showAssignModal = false;
        this.loadProject(projectId);
      }
    });
  }

  unassignEmployee(ep: EmployeeProjectResponse): void {
    if (!confirm(`¿Desasignar a ${ep.employeeFullName} del proyecto?`)) return;
    this.projectService.unassignEmployee(this.project()!.id, ep.employeeId).subscribe({
      next: () => {
        this.notification.success('Empleado desasignado correctamente');
        this.loadProject(this.project()!.id);
      }
    });
  }
}
