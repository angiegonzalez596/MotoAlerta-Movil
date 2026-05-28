import { Routes } from '@angular/router';
import { authGuard } from './guards/auth.guard';
import { TabsPage } from './pages/tabs/tabs.page';
import { HomePage } from './pages/home/home.page';
import { AlertasPage } from './pages/alertas/alertas.page';
import { MotoPage } from './pages/moto/moto.page';
import { ProfilePage } from './pages/profile/profile.page';
import { DocumentsPage } from './pages/documents/documents.page';

export const routes: Routes = [
  {
    path: '',
    redirectTo: 'login',
    pathMatch: 'full'
  },
  {
    path: 'login',
    loadComponent: () =>
      import('./pages/login/login.page').then((m) => m.LoginPage)
  },
  {
    path: 'register',
    loadComponent: () =>
      import('./pages/register/register.page').then((m) => m.RegisterPage)
  },
  {
    path: 'tabs',
    canActivate: [authGuard],
    component: TabsPage,
    children: [
      { path: '', redirectTo: 'home', pathMatch: 'full' },
      { path: 'home', component: HomePage },
      { path: 'alertas', component: AlertasPage },
      { path: 'moto', component: MotoPage },
      { path: 'profile', component: ProfilePage },
      {
        path: 'document/:vehicleId/:tipo',
        loadComponent: () =>
          import('./pages/document-detail/document-detail.page').then(
            (m) => m.DocumentDetailPage
          )
      }
    ]
  },
  {
    path: 'dashboard',
    redirectTo: 'tabs/home',
    pathMatch: 'full'
  },
  {
    path: 'vehicle/new',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./pages/vehicle-form/vehicle-form.page').then(
        (m) => m.VehicleFormPage
      )
  },
  {
    path: 'vehicle/:id/documents',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./pages/documents/documents.page').then(
        (m) => m.DocumentsPage
      )
  },
  {
    path: 'vehicle/:id/maintenances',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./pages/maintenances/maintenances.page').then(
        (m) => m.MaintenancesPage
      )
  },
  {
    path: 'vehicle/:id',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./pages/vehicle-form/vehicle-form.page').then(
        (m) => m.VehicleFormPage
      )
  },
  {
    path: '**',
    redirectTo: 'login'
  }
];
