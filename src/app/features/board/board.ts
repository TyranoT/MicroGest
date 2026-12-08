import { HlmTooltip } from '@spartan-ng/helm/tooltip';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucidePlus } from '@ng-icons/lucide';
import { HlmButton } from '@spartan-ng/helm/button';
import { CdkDrag, CdkDragDrop, CdkDragPlaceholder, CdkDropList, CdkDropListGroup } from '@angular/cdk/drag-drop';
import { Component, computed, inject, input } from '@angular/core';
import { filterIssues } from '../../core/issues/filter-issues';
import { IssueService } from '../../core/issues/issue.service';
import { IssueStatus, STATUSES } from '../../core/models';
import { ProjectService } from '../../core/projects/project.service';
import { UiState } from '../../core/ui/ui-state';
import { STATUS_META } from '../../shared/issue-meta';
import { IssueDialog } from '../issue-dialog/issue-dialog.service';
import { IssueCard } from './issue-card/issue-card';

@Component({
  viewProviders: [provideIcons({ lucidePlus })],
  selector: 'app-board',
  imports: [HlmTooltip, NgIcon, HlmButton, CdkDropListGroup, CdkDropList, CdkDrag, CdkDragPlaceholder, IssueCard],
  templateUrl: './board.html',
  styleUrl: './board.css',
})
export class Board {
  private readonly projects = inject(ProjectService);
  private readonly issueService = inject(IssueService);
  private readonly ui = inject(UiState);
  private readonly issueDialog = inject(IssueDialog);

  /** Chave do projeto, vinda da rota /p/:key/board. */
  readonly key = input.required<string>();

  protected readonly statusMeta = STATUS_META;
  protected readonly project = computed(() => this.projects.byKey(this.key()));

  /** Com busca ativa não dá para reordenar no meio de cards escondidos. */
  protected readonly dragDisabled = computed(() => this.ui.query().trim() !== '');

  protected readonly columns = computed(() => {
    const project = this.project();
    if (!project) return [];
    const grouped = this.issueService.columns(project.id)();
    const query = this.ui.query();
    return STATUSES.map((status) => ({ status, issues: filterIssues(grouped[status], project.key, query) }));
  });

  protected onDrop(event: CdkDragDrop<IssueStatus>, status: IssueStatus): void {
    this.issueService.move(event.item.data as string, status, event.currentIndex);
  }

  protected openIssue(id: string): void {
    this.issueDialog.openEdit(id);
  }

  protected newIssue(status: IssueStatus): void {
    this.issueDialog.openCreate(this.key(), status);
  }
}
