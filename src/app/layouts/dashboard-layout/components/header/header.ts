import { HlmTooltip } from '@spartan-ng/helm/tooltip';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideChevronDown, lucideFolderKanban, lucidePlus, lucideSearch } from '@ng-icons/lucide';
import { HlmButton } from '@spartan-ng/helm/button';
import { HlmInput } from '@spartan-ng/helm/input';
import { CdkMenu, CdkMenuItem, CdkMenuTrigger } from '@angular/cdk/menu';
import { Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ProjectService } from '../../../../core/projects/project.service';
import { UiState } from '../../../../core/ui/ui-state';
import { IssueDialog } from '../../../../features/issue-dialog/issue-dialog.service';

@Component({
  viewProviders: [provideIcons({ lucideChevronDown, lucideFolderKanban, lucidePlus, lucideSearch })],
  imports: [HlmTooltip, NgIcon, HlmButton, HlmInput, RouterLink, CdkMenuTrigger, CdkMenu, CdkMenuItem],
  selector: 'app-header',
  styleUrl: './header.css',
  templateUrl: './header.html',
})
export class Header {
  protected readonly ui = inject(UiState);
  private readonly projectService = inject(ProjectService);
  private readonly issueDialog = inject(IssueDialog);

  protected readonly projects = this.projectService.projects;
  protected readonly current = computed(() => {
    const key = this.ui.currentKey();
    return key ? this.projectService.byKey(key) : undefined;
  });

  protected onSearch(event: Event): void {
    this.ui.query.set((event.target as HTMLInputElement).value);
  }

  protected newIssue(): void {
    const key = this.ui.currentKey();
    if (key) this.issueDialog.openCreate(key);
  }
}
