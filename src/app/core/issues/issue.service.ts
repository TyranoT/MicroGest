import { Injectable, Signal, computed, inject } from '@angular/core';
import { Issue, IssuePriority, IssueStatus, IssueType, STATUSES } from '../models';
import { AppStore } from '../store/app-store';
import { normalizeLabels } from './normalize-labels';

export interface IssueInput {
  title: string;
  description: string;
  type: IssueType;
  priority: IssuePriority;
  status: IssueStatus;
  labels: string[];
}

export type IssueColumns = Record<IssueStatus, Issue[]>;

type TitleError = { ok: false; error: 'title-empty' };

@Injectable({ providedIn: 'root' })
export class IssueService {
  private readonly store = inject(AppStore);

  forProject(projectId: string): Signal<Issue[]> {
    return computed(() => this.store.state().issues.filter((i) => i.projectId === projectId));
  }

  columns(projectId: string): Signal<IssueColumns> {
    const issues = this.forProject(projectId);
    return computed(() => groupByStatus(issues()));
  }

  get(id: string): Issue | undefined {
    return this.store.state().issues.find((i) => i.id === id);
  }

  create(projectId: string, input: IssueInput): { ok: true; issue: Issue } | TitleError {
    const title = input.title.trim();
    if (!title) return { ok: false, error: 'title-empty' };

    const project = this.store.state().projects.find((p) => p.id === projectId);
    if (!project) throw new Error(`Projeto ${projectId} não existe`);

    const now = new Date().toISOString();
    const issue: Issue = {
      id: crypto.randomUUID(),
      projectId,
      number: project.nextNumber,
      title,
      description: input.description,
      type: input.type,
      priority: input.priority,
      status: input.status,
      labels: normalizeLabels(input.labels),
      order: this.endOfColumn(projectId, input.status),
      createdAt: now,
      updatedAt: now,
    };

    this.store.update((s) => ({
      ...s,
      projects: s.projects.map((p) => (p.id === projectId ? { ...p, nextNumber: p.nextNumber + 1 } : p)),
      issues: [...s.issues, issue],
    }));
    return { ok: true, issue };
  }

  update(id: string, input: IssueInput): { ok: true } | TitleError {
    const title = input.title.trim();
    if (!title) return { ok: false, error: 'title-empty' };

    const current = this.get(id);
    if (!current) return { ok: true };

    const statusChanged = current.status !== input.status;
    const updated: Issue = {
      ...current,
      ...input,
      title,
      labels: normalizeLabels(input.labels),
      order: statusChanged ? this.endOfColumn(current.projectId, input.status) : current.order,
      updatedAt: new Date().toISOString(),
    };
    this.store.update((s) => ({ ...s, issues: s.issues.map((i) => (i.id === id ? updated : i)) }));
    return { ok: true };
  }

  /** Move a issue para `toStatus` na posição `toIndex` e reescreve a ordem das colunas afetadas. */
  move(id: string, toStatus: IssueStatus, toIndex: number): void {
    const issue = this.get(id);
    if (!issue) return;

    const cols = groupByStatus(this.store.state().issues.filter((i) => i.projectId === issue.projectId));
    const source = cols[issue.status].filter((i) => i.id !== id);
    const target = issue.status === toStatus ? source : [...cols[toStatus]];
    const moved = { ...issue, status: toStatus, updatedAt: new Date().toISOString() };
    target.splice(Math.min(Math.max(toIndex, 0), target.length), 0, moved);

    const reordered = new Map<string, Issue>();
    for (const column of issue.status === toStatus ? [target] : [source, target]) {
      column.forEach((i, order) => reordered.set(i.id, { ...i, order }));
    }

    this.store.update((s) => ({ ...s, issues: s.issues.map((i) => reordered.get(i.id) ?? i) }));
  }

  remove(id: string): void {
    this.store.update((s) => ({ ...s, issues: s.issues.filter((i) => i.id !== id) }));
  }

  private endOfColumn(projectId: string, status: IssueStatus): number {
    const orders = this.store
      .state()
      .issues.filter((i) => i.projectId === projectId && i.status === status)
      .map((i) => i.order);
    return orders.length ? Math.max(...orders) + 1 : 0;
  }
}

function groupByStatus(issues: Issue[]): IssueColumns {
  const columns = Object.fromEntries(STATUSES.map((s) => [s, [] as Issue[]])) as IssueColumns;
  for (const issue of issues) columns[issue.status].push(issue);
  for (const status of STATUSES) columns[status].sort((a, b) => a.order - b.order);
  return columns;
}
