import { inject } from '@angular/core';
import { Routes } from '@angular/router';
import { projectExistsGuard } from './core/projects/project-exists.guard';
import { ProjectService } from './core/projects/project.service';
import { DashboardLayout } from './layouts/dashboard-layout/dashboard-layout';

/** `/` abre o último projeto usado, ou a lista de projetos. */
function startPage(): string {
  const projects = inject(ProjectService);
  const last = projects.lastKey();
  return last && projects.byKey(last) ? `/p/${last}/board` : '/projects';
}

export const routes: Routes = [
  {
    path: '',
    component: DashboardLayout,
    children: [
      { path: '', pathMatch: 'full', redirectTo: startPage },
      {
        path: 'projects',
        loadComponent: () => import('./features/projects/projects').then((m) => m.Projects),
      },
      {
        path: 'p/:key/board',
        canActivate: [projectExistsGuard],
        loadComponent: () => import('./features/board/board').then((m) => m.Board),
      },
      {
        path: 'p/:key/list',
        canActivate: [projectExistsGuard],
        loadComponent: () => import('./features/list/list').then((m) => m.List),
      },
    ],
  },
  { path: '**', redirectTo: '' },
];
