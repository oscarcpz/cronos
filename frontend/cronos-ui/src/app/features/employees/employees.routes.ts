import { Routes } from '@angular/router';
import { roleGuard } from '../../core/guards/role.guard';

export const employeesRoutes: Routes = [
  {
    path: '',
    loadComponent: () => import('./employee-list/employee-list.component').then(m => m.EmployeeListComponent)
  },
  {
    path: 'nuevo',
    loadComponent: () => import('./employee-form/employee-form.component').then(m => m.EmployeeFormComponent),
    canActivate: [roleGuard(['ADMIN'])]
  },
  {
    path: ':id',
    loadComponent: () => import('./employee-detail/employee-detail.component').then(m => m.EmployeeDetailComponent)
  },
  {
    path: ':id/editar',
    loadComponent: () => import('./employee-form/employee-form.component').then(m => m.EmployeeFormComponent),
    canActivate: [roleGuard(['ADMIN'])]
  }
];
