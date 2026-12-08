import { HlmTableImports } from '@spartan-ng/helm/table';
import { HlmBadge } from '@spartan-ng/helm/badge';
import { HlmTooltip } from '@spartan-ng/helm/tooltip';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucidePlus } from '@ng-icons/lucide';
import { HlmButton } from '@spartan-ng/helm/button';
import { DatePipe } from '@angular/common';
import { Component, computed, inject, input, signal } from '@angular/core';
import { filterIssues } from '../../core/issues/filter-issues';
import { IssueService } from '../../core/issues/issue.service';
import { Issue, IssuePriority, IssueStatus, STATUSES } from '../../core/models';
import { ProjectService } from '../../core/projects/project.service';
import { UiState } from '../../core/ui/ui-state';
import { PRIORITY_META, STATUS_META, TYPE_META, issueKey } from '../../shared/issue-meta';
import { LabelColorPipe } from '../../shared/label-color';
import { IssueDialog } from '../issue-dialog/issue-dialog.service';

type SortKey = 'number' | 'title' | 'status' | 'priority' | 'updatedAt';
type SortDir = 'asc' | 'desc';

const PRIORITY_RANK: Record<IssuePriority, number> = { high: 0, medium: 1, low: 2 };
const STATUS_RANK = Object.fromEntries(STATUSES.map((s, i) => [s, i])) as Record<IssueStatus, number>;

const COMPARE: Record<SortKey, (a: Issue, b: Issue) => number> = {
  number: (a, b) => a.number - b.number,
  title: (a, b) => a.title.localeCompare(b.title, 'pt-BR', { sensitivity: 'base' }),
  status: (a, b) => STATUS_RANK[a.status] - STATUS_RANK[b.status],
  priority: (a, b) => PRIORITY_RANK[a.priority] - PRIORITY_RANK[b.priority],
  updatedAt: (a, b) => a.updatedAt.localeCompare(b.updatedAt),
};

@Component({
  viewProviders: [provideIcons({ lucidePlus })],
  selector: 'app-list',
  imports: [HlmTableImports, HlmBadge, HlmTooltip, NgIcon, HlmButton, DatePipe, LabelColorPipe],
  templateUrl: './list.html',
})
export class List {
  private readonly projects = inject(ProjectService);
  private readonly issueService = inject(IssueService);
  private readonly ui = inject(UiState);
  private readonly issueDialog = inject(IssueDialog);

  /** Chave do projeto, vinda da rota /p/:key/list. */
  readonly key = input.required<string>();

  protected readonly typeMeta = TYPE_META;
  protected readonly statusMeta = STATUS_META;
  protected readonly priorityMeta = PRIORITY_META;
  protected readonly issueKey = issueKey;

  protected readonly sortKey = signal<SortKey>('number');
  protected readonly sortDir = signal<SortDir>('desc');

  protected readonly project = computed(() => this.projects.byKey(this.key()));
  protected readonly hasQuery = computed(() => this.ui.query().trim() !== '');

  protected readonly rows = computed(() => {
    const project = this.project();
    if (!project) return [];
    const filtered = filterIssues(this.issueService.forProject(project.id)(), project.key, this.ui.query());
    const compare = COMPARE[this.sortKey()];
    const direction = this.sortDir() === 'asc' ? 1 : -1;
    return [...filtered].sort((a, b) => compare(a, b) * direction || b.number - a.number);
  });

  /** Primeiro clique numa coluna ordena ascendente; o segundo inverte. */
  protected sortBy(key: SortKey): void {
    if (this.sortKey() === key) {
      this.sortDir.update((d) => (d === 'asc' ? 'desc' : 'asc'));
    } else {
      this.sortKey.set(key);
      this.sortDir.set('asc');
    }
  }

  protected sortIndicator(key: SortKey): string {
    if (this.sortKey() !== key) return '';
    return this.sortDir() === 'asc' ? '▴' : '▾';
  }

  protected open(issue: Issue): void {
    this.issueDialog.openEdit(issue.id);
  }

  protected create(): void {
    this.issueDialog.openCreate(this.key());
  }
}
