import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth.guard';

export const routes: Routes = [
  {
    path: '',
    pathMatch: 'full',
    loadComponent: () => import('./features/home/home').then((m) => m.Home)
  },
  {
    path: 'login',
    loadComponent: () => import('./features/auth/login/login').then((m) => m.Login)
  },
  {
    // A escolha entre professor e academia fica na tela de boas-vindas.
    path: 'cadastro',
    pathMatch: 'full',
    redirectTo: ''
  },
  {
    path: 'cadastro/professor',
    loadComponent: () =>
      import('./features/auth/signup-professor/signup-professor').then((m) => m.SignupProfessor)
  },
  {
    path: 'cadastro/academia',
    loadComponent: () => import('./features/auth/signup-academia/signup-academia').then((m) => m.SignupAcademia)
  },
  {
    // Moldura das telas logadas. Os caminhos e os guards de cada tela continuam os mesmos.
    path: '',
    loadComponent: () => import('./shared/layout/app-shell').then((m) => m.AppShell),
    canActivate: [authGuard],
    children: [
      {
        path: 'academia/dashboard',
        loadComponent: () => import('./features/academia/dashboard/dashboard').then((m) => m.AcademiaDashboard),
        canActivate: [authGuard],
        data: { role: 'ACADEMIA' }
      },
      {
        path: 'academia/professores/:id',
        loadComponent: () =>
          import('./features/academia/professor-detail/professor-detail').then((m) => m.ProfessorDetail),
        canActivate: [authGuard],
        data: { role: 'ACADEMIA' }
      },
      {
        path: 'academia/perfil',
        loadComponent: () =>
          import('./features/academia/profile-edit/profile-edit').then((m) => m.AcademiaProfileEdit),
        canActivate: [authGuard],
        data: { role: 'ACADEMIA' }
      },
      {
        path: 'professor/perfil',
        loadComponent: () => import('./features/professor/profile-edit/profile-edit').then((m) => m.ProfileEdit),
        canActivate: [authGuard],
        data: { role: 'PROFESSOR' }
      },
      {
        path: 'professor/academias',
        loadComponent: () => import('./features/professor/academias/academias').then((m) => m.ProfessorAcademias),
        canActivate: [authGuard],
        data: { role: 'PROFESSOR' }
      },
      {
        path: 'professor/academias/:id',
        loadComponent: () =>
          import('./features/professor/academia-detail/academia-detail').then((m) => m.ProfessorAcademiaDetail),
        canActivate: [authGuard],
        data: { role: 'PROFESSOR' }
      },
      {
        path: 'conta',
        loadComponent: () => import('./features/conta/conta').then((m) => m.Conta)
      }
    ]
  },
  {
    path: '**',
    redirectTo: ''
  }
];
