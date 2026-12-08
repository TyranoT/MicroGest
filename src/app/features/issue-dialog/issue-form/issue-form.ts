import { HlmTooltip } from '@spartan-ng/helm/tooltip';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideCheck, lucideTrash2, lucideX } from '@ng-icons/lucide';
import { HlmButton } from '@spartan-ng/helm/button';
import { HlmInput } from '@spartan-ng/helm/input';
import { HlmTextarea } from '@spartan-ng/helm/textarea';
import { HlmToggleGroupImports } from '@spartan-ng/helm/toggle-group';
import { BrnDialogRef } from '@spartan-ng/brain/dialog';
import { Component, inject, signal } from '@angular/core';
import { AbstractControl, NonNullableFormBuilder, ReactiveFormsModule, ValidationErrors } from '@angular/forms';
import { IssueInput, IssueService } from '../../../core/issues/issue.service';
import { IssuePriority, IssueStatus, IssueType, STATUSES } from '../../../core/models';
import { ProjectService } from '../../../core/projects/project.service';
import { PRIORITY_META, STATUS_META, SymbolMeta, TYPE_META, issueKey } from '../../../shared/issue-meta';
import { ConfirmService } from '../../../shared/confirm/confirm.service';
import { ISSUE_FORM_DATA } from '../issue-dialog.service';
import { LabelInput } from '../label-input/label-input';

function notBlank(control: AbstractControl<string>): ValidationErrors | null {
  return control.value.trim() ? null : { blank: true };
}

function options<T extends string>(meta: Record<T, SymbolMeta>): { value: T; meta: SymbolMeta }[] {
  return (Object.keys(meta) as T[]).map((value) => ({ value, meta: meta[value] }));
}

@Component({
  viewProviders: [provideIcons({ lucideCheck, lucideTrash2, lucideX })],
  selector: 'app-issue-form',
  imports: [HlmTooltip, NgIcon, HlmButton, HlmInput, HlmTextarea, HlmToggleGroupImports, ReactiveFormsModule, LabelInput],
  templateUrl: './issue-form.html',
})
export class IssueForm {
  private readonly data = inject(ISSUE_FORM_DATA);
  private readonly dialogRef = inject(BrnDialogRef);
  private readonly confirm = inject(ConfirmService);
  private readonly issues = inject(IssueService);
  private readonly projects = inject(ProjectService);

  private readonly existing = this.data.issueId ? this.issues.get(this.data.issueId) : undefined;

  protected readonly isEdit = this.data.mode === 'edit';
  protected readonly key = this.existing ? issueKey(this.data.projectKey, this.existing.number) : null;

  protected readonly typeOptions = options<IssueType>(TYPE_META);
  protected readonly priorityOptions = options<IssuePriority>(PRIORITY_META);
  protected readonly statusOptions = STATUSES.map((value) => ({ value, meta: STATUS_META[value] }));

  protected readonly groups = [
    { control: 'type', label: 'Tipo', options: this.typeOptions },
    { control: 'priority', label: 'Prioridade', options: this.priorityOptions },
    { control: 'status', label: 'Status', options: this.statusOptions },
  ] as const;

  protected readonly labels = signal<string[]>(this.existing?.labels ?? []);

  protected readonly form = inject(NonNullableFormBuilder).group({
    title: [this.existing?.title ?? '', notBlank],
    description: this.existing?.description ?? '',
    type: (this.existing?.type ?? 'task') as IssueType,
    priority: (this.existing?.priority ?? 'medium') as IssuePriority,
    status: (this.existing?.status ?? this.data.status ?? 'todo') as IssueStatus,
  });

  protected selectedLabel(control: 'type' | 'priority' | 'status'): string {
    const value = this.form.controls[control].value;
    return this.groups.find((g) => g.control === control)!.options.find((o) => o.value === value)?.meta.label ?? '';
  }

  protected typeMeta(): SymbolMeta {
    return TYPE_META[this.form.controls.type.value];
  }

  protected save(): void {
    if (this.form.invalid) return;
    const input: IssueInput = { ...this.form.getRawValue(), labels: this.labels() };

    const result = this.existing
      ? this.issues.update(this.existing.id, input)
      : this.issues.create(this.projects.byKey(this.data.projectKey)!.id, input);

    if (result.ok) this.dialogRef.close();
  }

  protected async remove(): Promise<void> {
    if (!this.existing) return;
    if (await this.confirm.ask(`Excluir ${this.key}?`, { destructive: true })) {
      this.issues.remove(this.existing.id);
      this.dialogRef.close();
    }
  }

  protected close(): void {
    this.dialogRef.close();
  }
}
