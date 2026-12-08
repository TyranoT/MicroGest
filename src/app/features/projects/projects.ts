import { HlmCard } from '@spartan-ng/helm/card';
import { HlmTooltip } from '@spartan-ng/helm/tooltip';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucidePencil, lucidePlus, lucideTrash2 } from '@ng-icons/lucide';
import { HlmButton } from '@spartan-ng/helm/button';
import { Component, inject, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { IssueService } from '../../core/issues/issue.service';
import { Project } from '../../core/models';
import { ProjectService } from '../../core/projects/project.service';
import { ConfirmService } from '../../shared/confirm/confirm.service';
import { ProjectForm } from './project-form/project-form';

/** `null`: formulário fechado; `'new'`: criando; `Project`: editando. */
type FormState = null | 'new' | Project;

@Component({
  viewProviders: [provideIcons({ lucidePencil, lucidePlus, lucideTrash2 })],
  selector: 'app-projects',
  imports: [HlmCard, HlmTooltip, NgIcon, HlmButton, RouterLink, ProjectForm],
  templateUrl: './projects.html',
  styleUrl: './projects.css',
})
export class Projects {
  private readonly router = inject(Router);
  private readonly issues = inject(IssueService);
  private readonly confirm = inject(ConfirmService);
  protected readonly projectService = inject(ProjectService);

  protected readonly projects = this.projectService.projects;
  protected readonly form = signal<FormState>(null);

  protected editing(project: Project): boolean {
    const form = this.form();
    return typeof form === 'object' && form?.id === project.id;
  }

  protected onSaved(project: Project): void {
    const wasNew = this.form() === 'new';
    this.form.set(null);
    if (wasNew) this.router.navigate(['/p', project.key, 'board']);
  }

  protected async remove(project: Project): Promise<void> {
    const count = this.issues.forProject(project.id)().length;
    if (await this.confirm.ask(`Excluir ${project.key} e ${count} issue(s)?`, { destructive: true })) {
      this.projectService.remove(project.id);
    }
  }
}
