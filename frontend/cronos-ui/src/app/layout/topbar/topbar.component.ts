import { Component, Output, EventEmitter, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { KeycloakService } from 'keycloak-angular';

@Component({
  selector: 'app-topbar',
  standalone: true,
  imports: [CommonModule],
  template: `
    <header class="topbar">
      <button class="menu-btn" (click)="toggleSidebar.emit()">
        <i class="bi bi-list"></i>
      </button>

      <div class="topbar-right">
        <span class="user-name">
          <i class="bi bi-person-circle me-2"></i>
          {{ userFullName() }}
        </span>
        <span class="user-role badge">{{ userRole() }}</span>
        <button class="logout-btn" (click)="logout()">
          <i class="bi bi-box-arrow-right"></i>
          <span>Salir</span>
        </button>
      </div>
    </header>
  `,
  styles: [`
    .topbar {
      height: var(--topbar-height);
      background: white;
      border-bottom: 1px solid var(--cronos-border);
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 0 1.5rem;
      flex-shrink: 0;
    }
    .menu-btn {
      background: none;
      border: none;
      font-size: 1.5rem;
      cursor: pointer;
      color: var(--cronos-text-muted);
      padding: 0.25rem;
      border-radius: 4px;
      &:hover { color: var(--cronos-text); background: var(--cronos-bg); }
    }
    .topbar-right {
      display: flex;
      align-items: center;
      gap: 1rem;
    }
    .user-name {
      font-size: 0.9rem;
      font-weight: 500;
      color: var(--cronos-text);
    }
    .user-role {
      background-color: #dbeafe;
      color: #1d4ed8;
      font-size: 0.75rem;
      padding: 0.2rem 0.6rem;
      border-radius: 20px;
      font-weight: 600;
    }
    .logout-btn {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      background: none;
      border: 1px solid var(--cronos-border);
      padding: 0.4rem 0.75rem;
      border-radius: 8px;
      cursor: pointer;
      font-size: 0.875rem;
      color: var(--cronos-text-muted);
      transition: all 0.2s;
      &:hover {
        background: #fee2e2;
        border-color: #fca5a5;
        color: #dc2626;
      }
    }
  `]
})
export class TopbarComponent {
  @Output() toggleSidebar = new EventEmitter<void>();

  private keycloak = inject(KeycloakService);

  userFullName = signal<string>('');
  userRole = signal<string>('');

  constructor() {
    const profile = this.keycloak.getKeycloakInstance().profile;
    if (profile) {
      this.userFullName.set(`${profile.firstName || ''} ${profile.lastName || ''}`.trim());
    }

    const roles = this.keycloak.getUserRoles();
    const appRoles = ['ADMIN', 'MANAGER', 'EMPLEADO', 'FINANCIERO'];
    const userAppRole = appRoles.find(r => roles.includes(r));
    if (userAppRole) {
      this.userRole.set(userAppRole);
    }
  }

  logout(): void {
    this.keycloak.logout(window.location.origin);
  }
}
