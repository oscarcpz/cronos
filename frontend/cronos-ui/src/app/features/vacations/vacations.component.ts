import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { FormsModule } from '@angular/forms';
import { VacationService } from '../../core/services/vacation.service';
import { SickLeaveService } from '../../core/services/sick-leave.service';
import { EmployeeService } from '../../core/services/employee.service';
import { NotificationService } from '../../core/services/notification.service';
import { VacationResponse, SickLeaveResponse, EmployeeResponse } from '../../core/models';
import { VacationType } from '../../core/models/vacation.model';
import { KeycloakService } from 'keycloak-angular';

@Component({
  selector: 'app-vacations',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, FormsModule],
  template: `
    <div class="page-header">
      <h1><i class="bi bi-calendar-check me-2"></i>Vacaciones y Bajas</h1>
    </div>

    <!-- Tabs -->
    <ul class="nav nav-tabs mb-3">
      <li class="nav-item">
        <button class="nav-link" [class.active]="activeTab() === 'vacations'"
                (click)="activeTab.set('vacations')">
          <i class="bi bi-sun me-1"></i>Vacaciones y permisos
        </button>
      </li>
      <li class="nav-item">
        <button class="nav-link" [class.active]="activeTab() === 'sick'"
                (click)="activeTab.set('sick')">
          <i class="bi bi-thermometer me-1"></i>Bajas médicas
        </button>
      </li>
    </ul>

    @if (activeTab() === 'vacations') {
      <div class="row g-3">
        <!-- Formulario vacaciones -->
        <div class="col-lg-4">
          <div class="cronos-card">
            <h5 class="mb-3">
              {{ vacationEditingId() ? 'Editar' : 'Registrar' }} ausencia
            </h5>
            <form [formGroup]="vacationForm" (ngSubmit)="submitVacation()">
              @if (canManage()) {
                <div class="mb-3">
                  <label class="form-label fw-semibold">Empleado *</label>
                  <select class="form-select" formControlName="employeeId">
                    <option value="">Seleccionar...</option>
                    @for (emp of employees(); track emp.id) {
                      <option [value]="emp.id">{{ emp.firstName }} {{ emp.lastName }}</option>
                    }
                  </select>
                </div>
              }
              <div class="mb-3">
                <label class="form-label fw-semibold">Tipo *</label>
                <select class="form-select" formControlName="type">
                  <option value="VACACIONES">Vacaciones</option>
                  <option value="FESTIVO">Festivo</option>
                  <option value="PERMISO">Permiso</option>
                </select>
              </div>
              <div class="mb-3">
                <label class="form-label fw-semibold">Fecha inicio *</label>
                <input type="date" class="form-control" formControlName="startDate">
              </div>
              <div class="mb-3">
                <label class="form-label fw-semibold">Fecha fin *</label>
                <input type="date" class="form-control" formControlName="endDate">
              </div>
              <div class="mb-3">
                <label class="form-label fw-semibold">Notas</label>
                <textarea class="form-control" formControlName="notes" rows="2"></textarea>
              </div>
              <div class="d-flex gap-2">
                <button type="submit" class="btn btn-cronos-primary flex-grow-1">
                  {{ vacationEditingId() ? 'Guardar' : 'Registrar' }}
                </button>
                @if (vacationEditingId()) {
                  <button type="button" class="btn btn-outline-secondary" (click)="cancelVacationEdit()">
                    Cancelar
                  </button>
                }
              </div>
            </form>
          </div>
        </div>

        <!-- Listado vacaciones -->
        <div class="col-lg-8">
          <div class="cronos-card">
            <div class="row g-2 mb-3">
              @if (canManage()) {
                <div class="col-md-4">
                  <select class="form-select form-select-sm" [(ngModel)]="vacFilterEmployee"
                          (change)="loadVacations()">
                    <option value="">Todos los empleados</option>
                    @for (emp of employees(); track emp.id) {
                      <option [value]="emp.id">{{ emp.firstName }} {{ emp.lastName }}</option>
                    }
                  </select>
                </div>
              }
              <div class="col-md-4">
                <input type="date" class="form-control form-control-sm"
                       [(ngModel)]="vacFilterFrom" (change)="loadVacations()">
              </div>
              <div class="col-md-4">
                <input type="date" class="form-control form-control-sm"
                       [(ngModel)]="vacFilterTo" (change)="loadVacations()">
              </div>
            </div>

            @if (vacations().length === 0) {
              <div class="empty-state">
                <i class="bi bi-calendar-x"></i>
                <p>No hay registros de ausencias</p>
              </div>
            } @else {
              <table class="cronos-table">
                <thead>
                  <tr>
                    @if (canManage()) { <th>Empleado</th> }
                    <th>Tipo</th>
                    <th>Desde</th>
                    <th>Hasta</th>
                    <th>Días</th>
                    <th>Acciones</th>
                  </tr>
                </thead>
                <tbody>
                  @for (v of vacations(); track v.id) {
                    <tr>
                      @if (canManage()) { <td>{{ v.employeeFullName }}</td> }
                      <td>
                        <span class="badge"
                              [class.bg-primary]="v.type === 'VACACIONES'"
                              [class.bg-success]="v.type === 'FESTIVO'"
                              [class.bg-warning]="v.type === 'PERMISO'">
                          {{ v.type }}
                        </span>
                      </td>
                      <td>{{ v.startDate }}</td>
                      <td>{{ v.endDate }}</td>
                      <td>{{ calcDays(v.startDate, v.endDate) }}</td>
                      <td>
                        <div class="d-flex gap-1">
                          <button class="btn btn-sm btn-outline-primary" (click)="editVacation(v)">
                            <i class="bi bi-pencil"></i>
                          </button>
                          <button class="btn btn-sm btn-outline-danger" (click)="deleteVacation(v)">
                            <i class="bi bi-trash"></i>
                          </button>
                        </div>
                      </td>
                    </tr>
                  }
                </tbody>
              </table>
            }
          </div>
        </div>
      </div>
    }

    @if (activeTab() === 'sick') {
      <div class="row g-3">
        <!-- Formulario bajas -->
        <div class="col-lg-4">
          <div class="cronos-card">
            <h5 class="mb-3">Registrar baja médica</h5>
            <form [formGroup]="sickForm" (ngSubmit)="submitSickLeave()">
              @if (canManage()) {
                <div class="mb-3">
                  <label class="form-label fw-semibold">Empleado *</label>
                  <select class="form-select" formControlName="employeeId">
                    <option value="">Seleccionar...</option>
                    @for (emp of employees(); track emp.id) {
                      <option [value]="emp.id">{{ emp.firstName }} {{ emp.lastName }}</option>
                    }
                  </select>
                </div>
              }
              <div class="mb-3">
                <label class="form-label fw-semibold">Fecha de baja *</label>
                <input type="date" class="form-control" formControlName="startDate">
              </div>
              <div class="mb-3">
                <label class="form-label fw-semibold">Fecha de alta</label>
                <input type="date" class="form-control" formControlName="endDate">
                <div class="form-text">Dejar vacío si la baja está activa</div>
              </div>
              <div class="mb-3">
                <label class="form-label fw-semibold">Notas</label>
                <textarea class="form-control" formControlName="notes" rows="2"></textarea>
              </div>
              <button type="submit" class="btn btn-cronos-primary w-100">Registrar</button>
            </form>
          </div>
        </div>

        <!-- Listado bajas -->
        <div class="col-lg-8">
          <div class="cronos-card">
            <div class="d-flex justify-content-between align-items-center mb-3">
              <div class="form-check form-switch">
                <input class="form-check-input" type="checkbox"
                       [(ngModel)]="sickActiveOnly" (change)="loadSickLeaves()">
                <label class="form-check-label">Solo bajas activas</label>
              </div>
            </div>

            @if (sickLeaves().length === 0) {
              <div class="empty-state">
                <i class="bi bi-thermometer"></i>
                <p>No hay bajas médicas registradas</p>
              </div>
            } @else {
              <table class="cronos-table">
                <thead>
                  <tr>
                    @if (canManage()) { <th>Empleado</th> }
                    <th>Fecha baja</th>
                    <th>Fecha alta</th>
                    <th>Estado</th>
                    <th>Acciones</th>
                  </tr>
                </thead>
                <tbody>
                  @for (sl of sickLeaves(); track sl.id) {
                    <tr>
                      @if (canManage()) { <td>{{ sl.employeeFullName }}</td> }
                      <td>{{ sl.startDate }}</td>
                      <td>{{ sl.endDate || 'En curso' }}</td>
                      <td>
                        <span [class]="sl.endDate ? 'badge-inactivo' : 'badge-cerrado'">
                          {{ sl.endDate ? 'Finalizada' : 'Activa' }}
                        </span>
                      </td>
                      <td>
                        <div class="d-flex gap-1">
                          <button class="btn btn-sm btn-outline-primary" (click)="editSickLeave(sl)">
                            <i class="bi bi-pencil"></i>
                          </button>
                          <button class="btn btn-sm btn-outline-danger" (click)="deleteSickLeave(sl)">
                            <i class="bi bi-trash"></i>
                          </button>
                        </div>
                      </td>
                    </tr>
                  }
                </tbody>
              </table>
            }
          </div>
        </div>
      </div>
    }
  `
})
export class VacationsComponent implements OnInit {
  private vacationService = inject(VacationService);
  private sickLeaveService = inject(SickLeaveService);
  private employeeService = inject(EmployeeService);
  private notification = inject(NotificationService);
  private keycloak = inject(KeycloakService);
  private fb = inject(FormBuilder);

  activeTab = signal<'vacations' | 'sick'>('vacations');
  vacations = signal<VacationResponse[]>([]);
  sickLeaves = signal<SickLeaveResponse[]>([]);
  employees = signal<EmployeeResponse[]>([]);
  canManage = signal(false);
  vacationEditingId = signal<number | null>(null);

  vacFilterEmployee = '';
  vacFilterFrom = new Date(new Date().setDate(1)).toISOString().split('T')[0];
  vacFilterTo = new Date(new Date().setMonth(new Date().getMonth() + 1)).toISOString().split('T')[0];
  sickActiveOnly = false;

  vacationForm = this.fb.group({
    employeeId: [''],
    type: ['VACACIONES' as VacationType],
    startDate: ['', Validators.required],
    endDate: ['', Validators.required],
    notes: ['']
  });

  sickForm = this.fb.group({
    employeeId: [''],
    startDate: ['', Validators.required],
    endDate: [''],
    notes: ['']
  });

  ngOnInit(): void {
    this.canManage.set(
      this.keycloak.isUserInRole('ADMIN') || this.keycloak.isUserInRole('MANAGER')
    );
    if (this.canManage()) {
      this.employeeService.getAll(0, 100).subscribe(p => this.employees.set(p.content));
    }
    this.loadVacations();
    this.loadSickLeaves();
  }

  loadVacations(): void {
    this.vacationService.getAll({
      employeeId: this.vacFilterEmployee ? +this.vacFilterEmployee : undefined,
      from: this.vacFilterFrom,
      to: this.vacFilterTo
    }).subscribe(v => this.vacations.set(v));
  }

  loadSickLeaves(): void {
    this.sickLeaveService.getAll({ activeOnly: this.sickActiveOnly }).subscribe(
      sl => this.sickLeaves.set(sl)
    );
  }

  calcDays(from: string, to: string): number {
    const d1 = new Date(from), d2 = new Date(to);
    return Math.ceil((d2.getTime() - d1.getTime()) / 86400000) + 1;
  }

  submitVacation(): void {
    if (this.vacationForm.invalid) { this.vacationForm.markAllAsTouched(); return; }
    const val = this.vacationForm.value;
    const req = {
      employeeId: +(val.employeeId || 0),
      type: val.type as VacationType,
      startDate: val.startDate!,
      endDate: val.endDate!,
      notes: val.notes || undefined
    };

    const action = this.vacationEditingId()
      ? this.vacationService.update(this.vacationEditingId()!, req)
      : this.vacationService.create(req);

    action.subscribe({
      next: () => {
        this.notification.success('Ausencia registrada correctamente');
        this.vacationForm.reset({ type: 'VACACIONES' });
        this.vacationEditingId.set(null);
        this.loadVacations();
      }
    });
  }

  editVacation(v: VacationResponse): void {
    this.vacationEditingId.set(v.id);
    this.vacationForm.patchValue({
      employeeId: v.employeeId.toString(),
      type: v.type,
      startDate: v.startDate,
      endDate: v.endDate,
      notes: v.notes || ''
    });
  }

  cancelVacationEdit(): void {
    this.vacationEditingId.set(null);
    this.vacationForm.reset({ type: 'VACACIONES' });
  }

  deleteVacation(v: VacationResponse): void {
    if (!confirm('¿Eliminar este registro de ausencia?')) return;
    this.vacationService.delete(v.id).subscribe({
      next: () => { this.notification.success('Registro eliminado'); this.loadVacations(); }
    });
  }

  submitSickLeave(): void {
    if (this.sickForm.invalid) { this.sickForm.markAllAsTouched(); return; }
    const val = this.sickForm.value;
    this.sickLeaveService.create({
      employeeId: +(val.employeeId || 0),
      startDate: val.startDate!,
      endDate: val.endDate || undefined,
      notes: val.notes || undefined
    }).subscribe({
      next: () => {
        this.notification.success('Baja médica registrada');
        this.sickForm.reset();
        this.loadSickLeaves();
      }
    });
  }

  editSickLeave(sl: SickLeaveResponse): void {
    this.sickForm.patchValue({
      employeeId: sl.employeeId.toString(),
      startDate: sl.startDate,
      endDate: sl.endDate || '',
      notes: sl.notes || ''
    });
  }

  deleteSickLeave(sl: SickLeaveResponse): void {
    if (!confirm('¿Eliminar este registro de baja médica?')) return;
    this.sickLeaveService.delete(sl.id).subscribe({
      next: () => { this.notification.success('Registro eliminado'); this.loadSickLeaves(); }
    });
  }
}
