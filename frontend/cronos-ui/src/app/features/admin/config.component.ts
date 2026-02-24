import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ConfigService } from '../../core/services/config.service';
import { NotificationService } from '../../core/services/notification.service';
import { AppConfigItem } from '../../core/models';

@Component({
  selector: 'app-config',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="page-header">
      <h1><i class="bi bi-gear me-2"></i>Configuración</h1>
    </div>

    <div class="cronos-card">
      @if (loading()) {
        <div class="loading-overlay">
          <div class="spinner-border text-primary"></div>
        </div>
      } @else {
        <p class="text-muted mb-4">
          Parámetros de configuración global de la aplicación. Los cambios tienen efecto inmediato.
        </p>
        <div class="table-responsive">
          <table class="cronos-table">
            <thead>
              <tr>
                <th style="width: 240px">Parámetro</th>
                <th>Descripción</th>
                <th style="width: 180px">Valor</th>
                <th style="width: 120px">Acciones</th>
              </tr>
            </thead>
            <tbody>
              @for (item of items(); track item.key) {
                <tr>
                  <td><code>{{ item.key }}</code></td>
                  <td class="text-muted small">{{ item.description }}</td>
                  <td>
                    <input type="text" class="form-control form-control-sm"
                           [(ngModel)]="editValues[item.key]">
                  </td>
                  <td>
                    <button class="btn btn-sm btn-cronos-primary"
                            [disabled]="saving() === item.key"
                            (click)="save(item)">
                      @if (saving() === item.key) {
                        <span class="spinner-border spinner-border-sm"></span>
                      } @else {
                        <i class="bi bi-check-lg"></i>
                      }
                      Guardar
                    </button>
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
export class ConfigComponent implements OnInit {
  private configService = inject(ConfigService);
  private notification = inject(NotificationService);

  items = signal<AppConfigItem[]>([]);
  loading = signal(true);
  saving = signal<string | null>(null);
  editValues: Record<string, string> = {};

  ngOnInit(): void {
    this.configService.getAll().subscribe({
      next: (data) => {
        this.items.set(data);
        data.forEach(item => this.editValues[item.key] = item.value);
        this.loading.set(false);
      },
      error: () => this.loading.set(false)
    });
  }

  save(item: AppConfigItem): void {
    const newValue = this.editValues[item.key];
    if (!newValue?.trim()) return;

    this.saving.set(item.key);
    this.configService.update(item.key, { value: newValue }).subscribe({
      next: (updated) => {
        this.items.update(list =>
          list.map(i => i.key === updated.key ? updated : i)
        );
        this.editValues[updated.key] = updated.value;
        this.notification.success(`Parámetro "${item.key}" actualizado`);
        this.saving.set(null);
      },
      error: () => this.saving.set(null)
    });
  }
}
