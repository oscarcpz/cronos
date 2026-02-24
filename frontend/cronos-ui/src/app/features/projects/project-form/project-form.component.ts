import { Component, OnInit, inject, signal } from '@angular/core';
import { Router, ActivatedRoute, RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { ProjectService } from '../../../core/services/project.service';
import { NotificationService } from '../../../core/services/notification.service';

@Component({
  selector: 'app-project-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  template: `
    <div class="page-header">
      <h1>
        <i class="bi bi-folder-plus me-2"></i>
        {{ isEdit() ? 'Editar proyecto' : 'Nuevo proyecto' }}
      </h1>
      <a routerLink="/proyectos" class="btn btn-outline-secondary">
        <i class="bi bi-arrow-left me-1"></i>Volver
      </a>
    </div>

    <div class="cronos-card" style="max-width: 800px;">
      <form [formGroup]="form" (ngSubmit)="onSubmit()">
        <div class="row g-3">
          <div class="col-md-8">
            <label class="form-label fw-semibold">Nombre del proyecto *</label>
            <input type="text" class="form-control" formControlName="name"
                   [class.is-invalid]="isInvalid('name')">
            <div class="invalid-feedback">El nombre es obligatorio</div>
          </div>
          <div class="col-md-4">
            <label class="form-label fw-semibold">Work Order *</label>
            <input type="text" class="form-control" formControlName="workOrder"
                   [class.is-invalid]="isInvalid('workOrder')"
                   placeholder="Ej: WO-2024-001">
            <div class="invalid-feedback">El work order es obligatorio</div>
          </div>
          <div class="col-12">
            <label class="form-label fw-semibold">Descripción</label>
            <textarea class="form-control" formControlName="description" rows="3"
                      placeholder="Descripción del proyecto..."></textarea>
          </div>
          <div class="col-md-4">
            <label class="form-label fw-semibold">Fecha de inicio *</label>
            <input type="date" class="form-control" formControlName="startDate"
                   [class.is-invalid]="isInvalid('startDate')">
            <div class="invalid-feedback">La fecha de inicio es obligatoria</div>
          </div>
          <div class="col-md-4">
            <label class="form-label fw-semibold">Fecha de fin</label>
            <input type="date" class="form-control" formControlName="endDate">
          </div>
          <div class="col-md-4">
            <label class="form-label fw-semibold">Importe a facturar (€)</label>
            <div class="input-group">
              <input type="number" class="form-control" formControlName="billingAmount"
                     min="0" step="0.01" placeholder="0.00">
              <span class="input-group-text">€</span>
            </div>
          </div>
        </div>

        <div class="mt-4 d-flex gap-2">
          <button type="submit" class="btn btn-cronos-primary" [disabled]="saving()">
            @if (saving()) {
              <span class="spinner-border spinner-border-sm me-2"></span>
            }
            <i class="bi bi-check-lg me-1"></i>
            {{ isEdit() ? 'Guardar cambios' : 'Crear proyecto' }}
          </button>
          <a routerLink="/proyectos" class="btn btn-outline-secondary">Cancelar</a>
        </div>
      </form>
    </div>
  `
})
export class ProjectFormComponent implements OnInit {
  private fb = inject(FormBuilder);
  private projectService = inject(ProjectService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);
  private notification = inject(NotificationService);

  isEdit = signal(false);
  saving = signal(false);
  private projectId: number | null = null;

  form = this.fb.group({
    name: ['', Validators.required],
    description: [''],
    workOrder: ['', Validators.required],
    startDate: ['', Validators.required],
    endDate: [''],
    billingAmount: [null as number | null]
  });

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.isEdit.set(true);
      this.projectId = +id;
      this.projectService.getById(this.projectId).subscribe(p => {
        this.form.patchValue({
          name: p.name,
          description: p.description || '',
          workOrder: p.workOrder,
          startDate: p.startDate,
          endDate: p.endDate || '',
          billingAmount: p.billingAmount
        });
      });
    }
  }

  isInvalid(field: string): boolean {
    const c = this.form.get(field);
    return !!(c?.invalid && c?.touched);
  }

  onSubmit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.saving.set(true);
    const request = this.form.value as any;

    const action = this.isEdit() && this.projectId
      ? this.projectService.update(this.projectId, request)
      : this.projectService.create(request);

    action.subscribe({
      next: () => {
        this.notification.success(this.isEdit() ? 'Proyecto actualizado' : 'Proyecto creado correctamente');
        this.router.navigate(['/proyectos']);
      },
      error: () => this.saving.set(false)
    });
  }
}
