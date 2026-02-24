import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth.guard';
import { roleGuard } from './core/guards/role.guard';

export const routes: Routes = [
  {
    path: '',
    loadComponent: () => import('./layout/layout.component').then(m => m.LayoutComponent),
    canActivate: [authGuard],
    children: [
      {
        path: '',
        redirectTo: 'dashboard',
        pathMatch: 'full'
      },
      {
        path: 'dashboard',
        loadChildren: () => import('./features/dashboard/dashboard.routes').then(m => m.dashboardRoutes)
      },
      {
        path: 'empleados',
        loadChildren: () => import('./features/employees/employees.routes').then(m => m.employeesRoutes),
        canActivate: [roleGuard(['ADMIN', 'MANAGER', 'FINANCIERO'])]
      },
      {
        path: 'proyectos',
        loadChildren: () => import('./features/projects/projects.routes').then(m => m.projectsRoutes)
      },
      {
        path: 'imputacion',
        loadChildren: () => import('./features/time-tracking/time-tracking.routes').then(m => m.timeTrackingRoutes)
      },
      {
        path: 'vacaciones',
        loadChildren: () => import('./features/vacations/vacations.routes').then(m => m.vacationsRoutes)
      },
      {
        path: 'facturacion',
        loadChildren: () => import('./features/reports/reports.routes').then(m => m.reportsRoutes),
        canActivate: [roleGuard(['ADMIN', 'FINANCIERO', 'MANAGER'])]
      },
      {
        path: 'admin',
        loadChildren: () => import('./features/admin/admin.routes').then(m => m.adminRoutes),
        canActivate: [roleGuard(['ADMIN'])]
      }
    ]
  },
  {
    path: 'sin-acceso',
    loadComponent: () => import('./shared/components/unauthorized/unauthorized.component')
      .then(m => m.UnauthorizedComponent)
  },
  {
    path: '**',
    redirectTo: ''
  }
];
