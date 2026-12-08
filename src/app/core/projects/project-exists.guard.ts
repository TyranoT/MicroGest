import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { ProjectService } from './project.service';

/** Só deixa abrir /p/:key/... se o projeto existir; e lembra dele como último aberto. */
export const projectExistsGuard: CanActivateFn = (route) => {
  const projects = inject(ProjectService);
  const key = route.paramMap.get('key') ?? '';

  if (!projects.byKey(key)) return inject(Router).parseUrl('/projects');

  projects.setLast(key);
  return true;
};
