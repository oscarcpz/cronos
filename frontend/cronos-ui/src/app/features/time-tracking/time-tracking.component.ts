import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule, DecimalPipe } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { FormsModule } from '@angular/forms';
import { TimeEntryService } from '../../core/services/time-entry.service';
import { EmployeeService } from '../../core/services/employee.service';
import { ProjectService } from '../../core/services/project.service';
import { NotificationService } from '../../core/services/notification.service';
import { TimeEntryResponse, EmployeeResponse, ProjectResponse } from '../../core/models';
import { KeycloakService } from 'keycloak-angular';

@Component({
  selector: 'app-time-tracking',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, FormsModule, DecimalPipe],
  template: `
    <div class="page-header">
      <h1><i class="bi bi-clock me-2"></i>Imputación de horas</h1>
    </div>

    <div class="row g-3">
      <!-- Formulario de imputación -->
      <div class="col-lg-4">
        <div class="cronos-card">
          <h5 class="mb-3">
            {{ editingId() ? 'Editar imputación' : 'Nueva imputación' }}
          </h5>
          <form [formGroup]="form" (ngSubmit)="onSubmit()">
            @if (isAdmin() || isManager()) {
              <div class="mb-3">
                <label class="form-label fw-semibold">Empleado *</label>
                <select class="form-select" formControlName="employeeId"
                        [class.is-invalid]="isInvalid('employeeId')">
                  <option value="">Seleccionar...</option>
                  @for (emp of employees(); track emp.id) {
                    <option [value]="emp.id">{{ emp.firstName }} {{ emp.lastName }}</option>
                  }
                </select>
                <div class="invalid-feedback">Selecciona un empleado</div>
              </div>
            }
            <div class="mb-3">
              <label class="form-label fw-semibold">Proyecto *</label>
              <select class="form-select" formControlName="projectId"
                      [class.is-invalid]="isInvalid('projectId')">
                <option value="">Seleccionar...</option>
                @for (p of projects(); track p.id) {
                  <option [value]="p.id">{{ p.name }} ({{ p.workOrder }})</option>
                }
              </select>
              <div class="invalid-feedback">Selecciona un proyecto</div>
            </div>
            <div class="mb-3">
              <label class="form-label fw-semibold">Fecha *</label>
              <input type="date" class="form-control" formControlName="entryDate"
                     [class.is-invalid]="isInvalid('entryDate')">
              <div class="invalid-feedback">La fecha es obligatoria</div>
            </div>
            <div class="mb-3">
              <label class="form-label fw-semibold">Horas *</label>
              <div class="input-group">
                <input type="number" class="form-control" formControlName="hours"
                       min="0.1" max="24" step="0.5" placeholder="0.0"
                       [class.is-invalid]="isInvalid('hours')">
                <span class="input-group-text">h</span>
              </div>
              <div class="invalid-feedback">Introduce un valor entre 0.1 y 24</div>
            </div>
            <div class="mb-3">
              <label class="form-label fw-semibold">Notas</label>
              <textarea class="form-control" formControlName="notes" rows="2"></textarea>
            </div>
            <div class="d-flex gap-2">
              <button type="submit" class="btn btn-cronos-primary flex-grow-1" [disabled]="saving()">
                @if (saving()) { <span class="spinner-border spinner-border-sm me-2"></span> }
                {{ editingId() ? 'Guardar' : 'Registrar' }}
              </button>
              @if (editingId()) {
                <button type="button" class="btn btn-outline-secondary" (click)="cancelEdit()">
                  Cancelar
                </button>
              }
            </div>
          </form>
        </div>
      </div>

      <!-- Listado de imputaciones -->
      <div class="col-lg-8">
        <div class="cronos-card">
          <!-- Filtros -->
          <div class="row g-2 mb-3">
            @if (isAdmin() || isManager()) {
              <div class="col-md-4">
                <select class="form-select form-select-sm" [(ngModel)]="filterEmployee" (change)="loadEntries()">
                  <option value="">Todos los empleados</option>
                  @for (emp of employees(); track emp.id) {
                    <option [value]="emp.id">{{ emp.firstName }} {{ emp.lastName }}</option>
                  }
                </select>
              </div>
            }
            <div class="col-md-4">
              <input type="date" class="form-control form-control-sm"
                     [(ngModel)]="filterFrom" (change)="loadEntries()">
            </div>
            <div class="col-md-4">
              <input type="date" class="form-control form-control-sm"
                     [(ngModel)]="filterTo" (change)="loadEntries()">
            </div>
          </div>

          @if (loading()) {
            <div class="loading-overlay"><div class="spinner-border text-primary"></div></div>
          } @else if (entries().length === 0) {
            <div class="empty-state">
              <i class="bi bi-clock-history"></i>
              <p>No hay imputaciones en el período seleccionado</p>
            </div>
          } @else {
            <div class="table-responsive">
              <table class="cronos-table">
                <thead>
                  <tr>
                    @if (isAdmin() || isManager()) { <th>Empleado</th> }
                    <th>Proyecto</th>
                    <th>Fecha</th>
                    <th>Horas</th>
                    <th>Notas</th>
                    <th>Acciones</th>
                  </tr>
                </thead>
                <tbody>
                  @for (entry of entries(); track entry.id) {
                    <tr>
                      @if (isAdmin() || isManager()) {
                        <td>{{ entry.employeeFullName }}</td>
                      }
                      <td>
                        <span class="fw-semibold">{{ entry.projectName }}</span>
                        <br><small class="text-muted"><code>{{ entry.workOrder }}</code></small>
                      </td>
                      <td>{{ entry.entryDate }}</td>
                      <td><strong>{{ entry.hours | number:'1.1-2' }}h</strong></td>
                      <td>{{ entry.notes || '-' }}</td>
                      <td>
                        <div class="d-flex gap-1">
                          <button class="btn btn-sm btn-outline-primary" (click)="edit(entry)">
                            <i class="bi bi-pencil"></i>
                          </button>
                          <button class="btn btn-sm btn-outline-danger" (click)="delete(entry)">
                            <i class="bi bi-trash"></i>
                          </button>
                        </div>
                      </td>
                    </tr>
                  }
                </tbody>
                <tfoot>
                  <tr class="fw-bold">
                    <td [attr.colspan]="(isAdmin() || isManager()) ? 3 : 2" class="text-end">Total:</td>
                    <td>{{ totalHours() | number:'1.1-2' }}h</td>
                    <td colspan="2"></td>
                  </tr>
                </tfoot>
              </table>
            </div>
          }
        </div>
      </div>
    </div>
  `
})
export class TimeTrackingComponent implements OnInit {
  private timeEntryService = inject(TimeEntryService);
  private employeeService = inject(EmployeeService);
  private projectService = inject(ProjectService);
  private notification = inject(NotificationService);
  private keycloak = inject(KeycloakService);
  private fb = inject(FormBuilder);

  entries = signal<TimeEntryResponse[]>([]);
  employees = signal<EmployeeResponse[]>([]);
  projects = signal<ProjectResponse[]>([]);
  loading = signal(false);
  saving = signal(false);
  editingId = signal<number | null>(null);

  isAdmin = signal(false);
  isManager = signal(false);

  filterEmployee = '';
  filterFrom = new Date(new Date().setDate(1)).toISOString().split('T')[0];
  filterTo = new Date().toISOString().split('T')[0];

  form = this.fb.group({
    employeeId: [''],
    projectId: ['', Validators.required],
    entryDate: ['', Validators.required],
    hours: [null, [Validators.required, Validators.min(0.1), Validators.max(24)]],
    notes: ['']
  });

  ngOnInit(): void {
    this.isAdmin.set(this.keycloak.isUserInRole('ADMIN'));
    this.isManager.set(this.keycloak.isUserInRole('MANAGER'));

    if (this.isAdmin() || this.isManager()) {
      this.employeeService.getAll(0, 100).subscribe(p => this.employees.set(p.content));
    }

    this.projectService.getAll(0, 100, undefined, 'ABIERTO')
      .subscribe(p => this.projects.set(p.content));

    this.loadEntries();
  }

  loadEntries(): void {
    this.loading.set(true);
    this.timeEntryService.getAll({
      employeeId: this.filterEmployee ? +this.filterEmployee : undefined,
      from: this.filterFrom,
      to: this.filterTo
    }).subscribe({
      next: (data) => { this.entries.set(data); this.loading.set(false); },
      error: () => this.loading.set(false)
    });
  }

  get totalHours(): ReturnType<typeof signal<number>> {
    return signal(this.entries().reduce((sum, e) => sum + e.hours, 0));
  }

  isInvalid(field: string): boolean {
    const c = this.form.get(field);
    return !!(c?.invalid && c?.touched);
  }

  edit(entry: TimeEntryResponse): void {
    this.editingId.set(entry.id);
    this.form.patchValue({
      employeeId: entry.employeeId.toString(),
      projectId: entry.projectId.toString(),
      entryDate: entry.entryDate,
      hours: entry.hours as any,
      notes: entry.notes || ''
    });
  }

  cancelEdit(): void {
    this.editingId.set(null);
    this.form.reset();
  }

  onSubmit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.saving.set(true);
    const val = this.form.value;
    const request = {
      employeeId: +(val.employeeId || 0),
      projectId: +(val.projectId!),
      entryDate: val.entryDate!,
      hours: +(val.hours!),
      notes: val.notes || undefined
    };

    const action = this.editingId()
      ? this.timeEntryService.update(this.editingId()!, request)
      : this.timeEntryService.create(request);

    action.subscribe({
      next: () => {
        this.notification.success(this.editingId() ? 'Imputación actualizada' : 'Horas registradas correctamente');
        this.form.reset();
        this.editingId.set(null);
        this.saving.set(false);
        this.loadEntries();
      },
      error: () => this.saving.set(false)
    });
  }

  delete(entry: TimeEntryResponse): void {
    if (!confirm(`¿Eliminar la imputación de ${entry.hours}h del ${entry.entryDate}?`)) return;
    this.timeEntryService.delete(entry.id).subscribe({
      next: () => {
        this.notification.success('Imputación eliminada');
        this.loadEntries();
      }
    });
  }
}
