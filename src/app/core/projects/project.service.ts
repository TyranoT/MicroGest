import { Injectable, computed, inject } from '@angular/core';
import { Project } from '../models';
import { AppStore } from '../store/app-store';

export interface ProjectInput {
  name: string;
  key: string;
  color: string;
}

export type ProjectError = 'key-format' | 'key-taken' | 'name-empty';

export type CreateProjectResult = { ok: true; project: Project } | { ok: false; error: ProjectError };

const KEY_PATTERN = /^[A-Z]{2,5}$/;

@Injectable({ providedIn: 'root' })
export class ProjectService {
  private readonly store = inject(AppStore);

  readonly projects = computed(() =>
    [...this.store.state().projects].sort((a, b) => a.createdAt.localeCompare(b.createdAt)),
  );

  readonly lastKey = computed(() => this.store.state().lastProjectKey);

  byKey(key: string): Project | undefined {
    return this.store.state().projects.find((p) => p.key === key);
  }

  create(input: ProjectInput): CreateProjectResult {
    const name = input.name.trim();
    const key = input.key.trim().toUpperCase();

    if (!name) return { ok: false, error: 'name-empty' };
    if (!KEY_PATTERN.test(key)) return { ok: false, error: 'key-format' };
    if (this.byKey(key)) return { ok: false, error: 'key-taken' };

    const project: Project = {
      id: crypto.randomUUID(),
      key,
      name,
      color: input.color,
      nextNumber: 1,
      createdAt: new Date().toISOString(),
    };
    this.store.update((s) => ({ ...s, projects: [...s.projects, project] }));
    return { ok: true, project };
  }

  /** A chave nunca muda depois de criada: só nome e cor. */
  update(id: string, changes: { name?: string; color?: string }): void {
    const name = changes.name?.trim();
    this.store.update((s) => ({
      ...s,
      projects: s.projects.map((p) =>
        p.id === id ? { ...p, name: name || p.name, color: changes.color ?? p.color } : p,
      ),
    }));
  }

  /** Remove o projeto e todas as issues dele. */
  remove(id: string): void {
    this.store.update((s) => {
      const removed = s.projects.find((p) => p.id === id);
      return {
        ...s,
        projects: s.projects.filter((p) => p.id !== id),
        issues: s.issues.filter((i) => i.projectId !== id),
        lastProjectKey: s.lastProjectKey === removed?.key ? null : s.lastProjectKey,
      };
    });
  }

  setLast(key: string): void {
    if (this.store.state().lastProjectKey === key) return;
    this.store.update((s) => ({ ...s, lastProjectKey: key }));
  }
}
