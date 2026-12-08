import { Injectable, InjectionToken, inject } from '@angular/core';
import { HlmDialogService } from '@spartan-ng/helm/dialog';
import { IssueService } from '../../core/issues/issue.service';
import { IssueStatus } from '../../core/models';
import { AppStore } from '../../core/store/app-store';

export interface IssueFormData {
  mode: 'create' | 'edit';
  projectKey: string;
  issueId?: string;
  status?: IssueStatus;
}

/** Dados do modal de issue, fornecidos pelo IssueDialog ao abrir. */
export const ISSUE_FORM_DATA = new InjectionToken<IssueFormData>('ISSUE_FORM_DATA');

/** Abre o modal central de issue (criar ou editar) com o Dialog do Spartan. */
@Injectable({ providedIn: 'root' })
export class IssueDialog {
  private readonly dialog = inject(HlmDialogService);
  private readonly issues = inject(IssueService);
  private readonly store = inject(AppStore);

  openCreate(projectKey: string, status: IssueStatus = 'todo'): void {
    this.open({ mode: 'create', projectKey, status });
  }

  openEdit(issueId: string): void {
    const issue = this.issues.get(issueId);
    const project = this.store.state().projects.find((p) => p.id === issue?.projectId);
    if (!issue || !project) return;
    this.open({ mode: 'edit', projectKey: project.key, issueId });
  }

  private async open(data: IssueFormData): Promise<void> {
    const { IssueForm } = await import('./issue-form/issue-form');
    this.dialog.open(IssueForm, {
      providers: [{ provide: ISSUE_FORM_DATA, useValue: data }],
      ariaLabel: data.mode === 'create' ? 'Nova issue' : 'Editar issue',
      autoFocus: '[data-autofocus]',
      showCloseButton: false,
      contentClass: 'w-[min(560px,calc(100vw-2rem))] max-w-none sm:max-w-none gap-0 bg-transparent p-0 ring-0',
    });
  }
}
