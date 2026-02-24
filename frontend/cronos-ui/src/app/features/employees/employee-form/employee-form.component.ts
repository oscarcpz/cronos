import { Component, OnInit, OnDestroy, inject, signal } from '@angular/core';
import { Router, ActivatedRoute, RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { debounceTime, distinctUntilChanged, Subscription } from 'rxjs';
import { EmployeeService } from '../../../core/services/employee.service';
import { ConfigService } from '../../../core/services/config.service';
import { NotificationService } from '../../../core/services/notification.service';

@Component({
  selector: 'app-employee-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  template: `
    <div class="page-header">
      <h1>
        <i class="bi bi-person-plus me-2"></i>
        {{ isEdit() ? 'Editar empleado' : 'Nuevo empleado' }}
      </h1>
      <a routerLink="/empleados" class="btn btn-outline-secondary">
        <i class="bi bi-arrow-left me-1"></i>Volver
      </a>
    </div>

    <div class="cronos-card" style="max-width: 800px;">
      <form [formGroup]="form" (ngSubmit)="onSubmit()">
        <div class="row g-3">
          <div class="col-md-6">
            <label class="form-label fw-semibold">Nombre *</label>
            <input type="text" class="form-control" formControlName="firstName"
                   [class.is-invalid]="isInvalid('firstName')">
            <div class="invalid-feedback">El nombre es obligatorio</div>
          </div>
          <div class="col-md-6">
            <label class="form-label fw-semibold">Apellidos *</label>
            <input type="text" class="form-control" formControlName="lastName"
                   [class.is-invalid]="isInvalid('lastName')">
            <div class="invalid-feedback">Los apellidos son obligatorios</div>
          </div>
          <div class="col-md-6">
            <label class="form-label fw-semibold">Email *</label>
            <input type="email" class="form-control" formControlName="email"
                   [class.is-invalid]="isInvalid('email')">
            <div class="invalid-feedback">Introduce un email válido</div>
          </div>
          <div class="col-md-6">
            <label class="form-label fw-semibold">Teléfono</label>
            <input type="tel" class="form-control" formControlName="phone">
          </div>
          <div class="col-md-6">
            <label class="form-label fw-semibold">Fecha de incorporación *</label>
            <input type="date" class="form-control" formControlName="joinDate"
                   [class.is-invalid]="isInvalid('joinDate')">
            <div class="invalid-feedback">La fecha de incorporación es obligatoria</div>
          </div>
          <div class="col-md-6">
            <label class="form-label fw-semibold">Fecha de baja</label>
            <input type="date" class="form-control" formControlName="leaveDate">
          </div>

          <div class="col-12"><hr class="my-2"><h6 class="text-muted">Información salarial</h6></div>

          <div class="col-md-6">
            <label class="form-label fw-semibold">
              Salario anual bruto (€)
            </label>
            <div class="input-group">
              <input type="number" class="form-control" formControlName="annualSalary"
                     min="0" step="0.01" placeholder="0.00">
              <span class="input-group-text">€</span>
            </div>
            @if (factorCoste()) {
              <div class="form-text">Factor coste: × {{ factorCoste() }} → coste empresa</div>
            }
          </div>
          <div class="col-md-6">
            <label class="form-label fw-semibold">Coste empresa (€)</label>
            <div class="input-group">
              <input type="number" class="form-control" formControlName="companyCost"
                     min="0" step="0.01" placeholder="0.00">
              <span class="input-group-text">€</span>
            </div>
            @if (diasLaborales()) {
              <div class="form-text">÷ {{ diasLaborales() }} días → tarifa diaria</div>
            }
          </div>
          <div class="col-md-6">
            <label class="form-label fw-semibold">Tarifa diaria (€)</label>
            <div class="input-group">
              <input type="number" class="form-control" formControlName="dailyRate"
                     min="0" step="0.01" placeholder="0.00">
              <span class="input-group-text">€</span>
            </div>
          </div>
          <div class="col-md-6">
            <label class="form-label fw-semibold">Bonus (€)</label>
            <div class="input-group">
              <input type="number" class="form-control" formControlName="bonus"
                     min="0" step="0.01" placeholder="0.00">
              <span class="input-group-text">€</span>
            </div>
          </div>
          <div class="col-md-6">
            <label class="form-label fw-semibold">ID de usuario Keycloak</label>
            <input type="text" class="form-control" formControlName="keycloakUserId"
                   placeholder="UUID del usuario en Keycloak">
          </div>
        </div>

        <div class="mt-4 d-flex gap-2">
          <button type="submit" class="btn btn-cronos-primary" [disabled]="saving()">
            @if (saving()) {
              <span class="spinner-border spinner-border-sm me-2"></span>
            }
            <i class="bi bi-check-lg me-1"></i>
            {{ isEdit() ? 'Guardar cambios' : 'Crear empleado' }}
          </button>
          <a routerLink="/empleados" class="btn btn-outline-secondary">Cancelar</a>
        </div>
      </form>
    </div>
  `
})
export class EmployeeFormComponent implements OnInit, OnDestroy {
  private fb = inject(FormBuilder);
  private employeeService = inject(EmployeeService);
  private configService = inject(ConfigService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);
  private notification = inject(NotificationService);

  isEdit = signal(false);
  saving = signal(false);
  factorCoste = signal<number | null>(null);
  diasLaborales = signal<number | null>(null);

  private employeeId: number | null = null;
  private subs = new Subscription();
  private skipAutoCalc = false;

  form = this.fb.group({
    firstName: ['', Validators.required],
    lastName: ['', Validators.required],
    email: ['', [Validators.required, Validators.email]],
    phone: [''],
    joinDate: ['', Validators.required],
    leaveDate: [''],
    dailyRate: [null as number | null],
    companyCost: [null as number | null],
    annualSalary: [null as number | null],
    bonus: [null as number | null],
    keycloakUserId: ['']
  });

  ngOnInit(): void {
    this.configService.getAll().subscribe(configs => {
      const factor = configs.find(c => c.key === 'empresa.factor_coste');
      const dias = configs.find(c => c.key === 'empresa.dias_laborales');
      if (factor) this.factorCoste.set(parseFloat(factor.value));
      if (dias) this.diasLaborales.set(parseFloat(dias.value));
      this.setupAutoCalc();
    });

    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.isEdit.set(true);
      this.employeeId = +id;
      this.employeeService.getById(this.employeeId).subscribe(emp => {
        this.skipAutoCalc = true;
        this.form.patchValue({
          firstName: emp.firstName,
          lastName: emp.lastName,
          email: emp.email,
          phone: emp.phone || '',
          joinDate: emp.joinDate,
          leaveDate: emp.leaveDate || '',
          dailyRate: emp.dailyRate,
          companyCost: emp.companyCost,
          annualSalary: emp.annualSalary,
          bonus: emp.bonus,
          keycloakUserId: emp.keycloakUserId || ''
        });
        this.skipAutoCalc = false;
      });
    }
  }

  ngOnDestroy(): void {
    this.subs.unsubscribe();
  }

  private setupAutoCalc(): void {
    // annualSalary → companyCost
    this.subs.add(
      this.form.get('annualSalary')!.valueChanges.pipe(
        debounceTime(300),
        distinctUntilChanged()
      ).subscribe(salary => {
        if (this.skipAutoCalc) return;
        const factor = this.factorCoste();
        if (salary != null && factor != null) {
          const cost = Math.round(salary * factor * 100) / 100;
          this.skipAutoCalc = true;
          this.form.patchValue({ companyCost: cost }, { emitEvent: false });
          const dias = this.diasLaborales();
          if (dias != null && dias > 0) {
            const rate = Math.round((cost / dias) * 100) / 100;
            this.form.patchValue({ dailyRate: rate }, { emitEvent: false });
          }
          this.skipAutoCalc = false;
        }
      })
    );

    // companyCost → dailyRate
    this.subs.add(
      this.form.get('companyCost')!.valueChanges.pipe(
        debounceTime(300),
        distinctUntilChanged()
      ).subscribe(cost => {
        if (this.skipAutoCalc) return;
        const dias = this.diasLaborales();
        if (cost != null && dias != null && dias > 0) {
          const rate = Math.round((cost / dias) * 100) / 100;
          this.form.patchValue({ dailyRate: rate }, { emitEvent: false });
        }
      })
    );
  }

  isInvalid(field: string): boolean {
    const control = this.form.get(field);
    return !!(control?.invalid && control?.touched);
  }

  onSubmit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.saving.set(true);
    const request = this.form.value as any;

    const action = this.isEdit() && this.employeeId
      ? this.employeeService.update(this.employeeId, request)
      : this.employeeService.create(request);

    action.subscribe({
      next: () => {
        this.notification.success(this.isEdit() ? 'Empleado actualizado' : 'Empleado creado correctamente');
        this.router.navigate(['/empleados']);
      },
      error: () => this.saving.set(false)
    });
  }
}
