import { Dialog } from '@angular/cdk/dialog';
import { Injectable, inject } from '@angular/core';
import { IssueService } from '../../core/issues/issue.service';
import { IssueStatus } from '../../core/models';
import { AppStore } from '../../core/store/app-store';

export interface IssueFormData {
  mode: 'create' | 'edit';
  projectKey: string;
  issueId?: string;
  status?: IssueStatus;
}

/** Abre o modal central de issue (criar ou editar). */
@Injectable({ providedIn: 'root' })
export class IssueDialog {
  private readonly dialog = inject(Dialog);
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
      data,
      width: 'min(560px, calc(100vw - 2rem))',
      backdropClass: 'issue-dialog-backdrop',
      ariaLabel: data.mode === 'create' ? 'Nova issue' : 'Editar issue',
    });
  }
}
