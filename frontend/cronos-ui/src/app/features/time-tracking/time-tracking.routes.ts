import { Routes } from '@angular/router';

export const timeTrackingRoutes: Routes = [
  {
    path: '',
    loadComponent: () => import('./time-tracking.component').then(m => m.TimeTrackingComponent)
  }
];
