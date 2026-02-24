import { Routes } from '@angular/router';

export const vacationsRoutes: Routes = [
  {
    path: '',
    loadComponent: () => import('./vacations.component').then(m => m.VacationsComponent)
  }
];
