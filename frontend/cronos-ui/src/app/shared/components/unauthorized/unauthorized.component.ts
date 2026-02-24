import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-unauthorized',
  standalone: true,
  imports: [RouterLink],
  template: `
    <div class="unauthorized-page">
      <div class="unauthorized-card">
        <i class="bi bi-shield-exclamation"></i>
        <h2>Acceso denegado</h2>
        <p>No tiene permisos para acceder a esta sección.</p>
        <a routerLink="/dashboard" class="btn btn-primary">Ir al Dashboard</a>
      </div>
    </div>
  `,
  styles: [`
    .unauthorized-page {
      display: flex;
      align-items: center;
      justify-content: center;
      height: 100vh;
      background: var(--cronos-bg);
    }
    .unauthorized-card {
      text-align: center;
      background: white;
      padding: 3rem;
      border-radius: 16px;
      box-shadow: 0 4px 20px rgba(0,0,0,0.08);
    }
    .unauthorized-card i {
      font-size: 4rem;
      color: #dc2626;
      display: block;
      margin-bottom: 1rem;
    }
    h2 { color: #1e293b; margin-bottom: 0.5rem; }
    p { color: #64748b; margin-bottom: 1.5rem; }
  `]
})
export class UnauthorizedComponent {}
