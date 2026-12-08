import { HlmCard } from '@spartan-ng/helm/card';
import { HlmBadge } from '@spartan-ng/helm/badge';
import { HlmTooltip } from '@spartan-ng/helm/tooltip';
import { Component, computed, input, output } from '@angular/core';
import { Issue } from '../../../core/models';
import { PRIORITY_META, TYPE_META, issueKey } from '../../../shared/issue-meta';
import { LabelColorPipe } from '../../../shared/label-color';

const MAX_LABELS = 3;

@Component({
  selector: 'app-issue-card',
  imports: [HlmCard, HlmBadge, HlmTooltip, LabelColorPipe],
  templateUrl: './issue-card.html',
  host: {
    class: 'block',
    role: 'button',
    tabindex: '0',
    '[attr.data-issue]': 'issue().id',
    '[attr.aria-label]': 'key() + " " + issue().title',
    '(click)': 'open.emit(issue().id)',
    '(keydown.enter)': 'open.emit(issue().id)',
  },
})
export class IssueCard {
  readonly issue = input.required<Issue>();
  readonly projectKey = input.required<string>();
  readonly open = output<string>();

  protected readonly key = computed(() => issueKey(this.projectKey(), this.issue().number));
  protected readonly type = computed(() => TYPE_META[this.issue().type]);
  protected readonly priority = computed(() => PRIORITY_META[this.issue().priority]);
  protected readonly labels = computed(() => this.issue().labels.slice(0, MAX_LABELS));
  protected readonly hiddenLabels = computed(() => this.issue().labels.length - this.labels().length);
}
