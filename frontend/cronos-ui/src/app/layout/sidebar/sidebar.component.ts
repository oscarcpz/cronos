import { Component, Input, Output, EventEmitter, inject } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { CommonModule } from '@angular/common';
import { KeycloakService } from 'keycloak-angular';

interface NavItem {
  label: string;
  icon: string;
  route: string;
  roles: string[];
}

@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [RouterLink, RouterLinkActive, CommonModule],
  template: `
    <aside class="sidebar" [class.collapsed]="collapsed">
      <div class="sidebar-header">
        <div class="logo">
          <i class="bi bi-clock-history"></i>
          @if (!collapsed) {
            <span class="logo-text">Cronos</span>
          }
        </div>
        <button class="collapse-btn" (click)="toggleCollapse.emit()">
          <i class="bi" [class.bi-chevron-left]="!collapsed" [class.bi-chevron-right]="collapsed"></i>
        </button>
      </div>

      <nav class="sidebar-nav">
        @for (item of visibleNavItems; track item.route) {
          <a [routerLink]="item.route"
             routerLinkActive="active"
             class="nav-item"
             [title]="collapsed ? item.label : ''">
            <i class="bi" [class]="item.icon"></i>
            @if (!collapsed) {
              <span>{{ item.label }}</span>
            }
          </a>
        }
      </nav>
    </aside>
  `,
  styles: [`
    .sidebar {
      width: var(--sidebar-width);
      background: #1e293b;
      color: white;
      display: flex;
      flex-direction: column;
      transition: width 0.3s ease;
      flex-shrink: 0;
      overflow: hidden;
    }
    .sidebar.collapsed { width: 64px; }
    .sidebar-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 1rem;
      border-bottom: 1px solid rgba(255,255,255,0.1);
      min-height: var(--topbar-height);
    }
    .logo {
      display: flex;
      align-items: center;
      gap: 0.75rem;
      font-size: 1.25rem;
      font-weight: 700;
    }
    .logo i { font-size: 1.5rem; color: #60a5fa; }
    .logo-text { white-space: nowrap; }
    .collapse-btn {
      background: none;
      border: none;
      color: rgba(255,255,255,0.6);
      cursor: pointer;
      padding: 0.25rem;
      border-radius: 4px;
      &:hover { color: white; background: rgba(255,255,255,0.1); }
    }
    .sidebar-nav { padding: 0.75rem 0; flex: 1; }
    .nav-item {
      display: flex;
      align-items: center;
      gap: 0.75rem;
      padding: 0.75rem 1rem;
      color: rgba(255,255,255,0.7);
      text-decoration: none;
      transition: all 0.2s;
      border-left: 3px solid transparent;
      &:hover { color: white; background: rgba(255,255,255,0.05); }
      &.active {
        color: #60a5fa;
        background: rgba(96, 165, 250, 0.1);
        border-left-color: #60a5fa;
      }
    }
    .nav-item i { font-size: 1.125rem; min-width: 20px; }
    .nav-item span { white-space: nowrap; font-size: 0.9rem; font-weight: 500; }
  `]
})
export class SidebarComponent {
  @Input() collapsed = false;
  @Output() toggleCollapse = new EventEmitter<void>();

  private keycloak = inject(KeycloakService);

  private readonly navItems: NavItem[] = [
    { label: 'Dashboard', icon: 'bi-speedometer2', route: '/dashboard', roles: ['ADMIN', 'MANAGER', 'EMPLEADO', 'FINANCIERO'] },
    { label: 'Empleados', icon: 'bi-people', route: '/empleados', roles: ['ADMIN', 'MANAGER', 'FINANCIERO'] },
    { label: 'Proyectos', icon: 'bi-folder2-open', route: '/proyectos', roles: ['ADMIN', 'MANAGER', 'FINANCIERO', 'EMPLEADO'] },
    { label: 'Imputación', icon: 'bi-clock', route: '/imputacion', roles: ['ADMIN', 'MANAGER', 'EMPLEADO'] },
    { label: 'Vacaciones', icon: 'bi-calendar-check', route: '/vacaciones', roles: ['ADMIN', 'MANAGER', 'EMPLEADO'] },
    { label: 'Facturación', icon: 'bi-receipt', route: '/facturacion', roles: ['ADMIN', 'FINANCIERO', 'MANAGER'] },
    { label: 'Administración', icon: 'bi-gear', route: '/admin', roles: ['ADMIN'] }
  ];

  get visibleNavItems(): NavItem[] {
    return this.navItems.filter(item =>
      item.roles.some(role => this.keycloak.isUserInRole(role))
    );
  }
}
