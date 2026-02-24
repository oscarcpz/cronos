import { Routes } from '@angular/router';
import { roleGuard } from '../../core/guards/role.guard';

export const adminRoutes: Routes = [
  {
    path: '',
    loadComponent: () => import('./config.component').then(m => m.ConfigComponent),
    canActivate: [roleGuard(['ADMIN'])]
  }
];
