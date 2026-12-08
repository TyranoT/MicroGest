import { HlmTooltip } from '@spartan-ng/helm/tooltip';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideCheck, lucideX } from '@ng-icons/lucide';
import { HlmButton } from '@spartan-ng/helm/button';
import { HlmInput } from '@spartan-ng/helm/input';
import { Component, OnInit, inject, input, output, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule } from '@angular/forms';
import { Project } from '../../../core/models';
import { ProjectError, ProjectService } from '../../../core/projects/project.service';

export const PROJECT_COLORS = ['#f472b6', '#38bdf8', '#a3e635', '#fbbf24', '#a78bfa', '#2dd4bf'];

const ERROR_TEXT: Record<ProjectError, string> = {
  'key-format': '2 a 5 letras',
  'key-taken': 'Chave já usada',
  'name-empty': 'Nome obrigatório',
};

/** Formulário de criar/editar projeto. Sem `project`, cria; com, edita nome e cor. */
@Component({
  viewProviders: [provideIcons({ lucideCheck, lucideX })],
  selector: 'app-project-form',
  imports: [HlmTooltip, NgIcon, HlmButton, HlmInput, ReactiveFormsModule],
  templateUrl: './project-form.html',
})
export class ProjectForm implements OnInit {
  private readonly projects = inject(ProjectService);

  readonly project = input<Project | null>(null);
  readonly saved = output<Project>();
  readonly cancelled = output<void>();

  protected readonly colors = PROJECT_COLORS;
  protected readonly error = signal<{ field: 'name' | 'key'; text: string } | null>(null);

  protected readonly form = inject(NonNullableFormBuilder).group({
    name: '',
    key: '',
    color: PROJECT_COLORS[0],
  });

  ngOnInit(): void {
    const project = this.project();
    if (project) {
      this.form.setValue({ name: project.name, key: project.key, color: project.color });
      this.form.controls.key.disable();
    }
  }

  protected submit(): void {
    const project = this.project();
    const { name, key, color } = this.form.getRawValue();

    if (project) {
      if (!name.trim()) return this.error.set({ field: 'name', text: ERROR_TEXT['name-empty'] });
      this.projects.update(project.id, { name, color });
      this.saved.emit(this.projects.byKey(project.key)!);
      return;
    }

    const result = this.projects.create({ name, key, color });
    if (result.ok) {
      this.saved.emit(result.project);
    } else {
      this.error.set({ field: result.error === 'name-empty' ? 'name' : 'key', text: ERROR_TEXT[result.error] });
    }
  }
}
