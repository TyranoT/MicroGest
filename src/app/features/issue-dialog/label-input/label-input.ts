import { HlmBadge } from '@spartan-ng/helm/badge';
import { HlmTooltip } from '@spartan-ng/helm/tooltip';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideX } from '@ng-icons/lucide';
import { Component, model } from '@angular/core';
import { normalizeLabels } from '../../../core/issues/normalize-labels';
import { LabelColorPipe } from '../../../shared/label-color';

/** Campo de etiquetas em chips: Enter ou vírgula adiciona, ✕ ou Backspace remove. */
@Component({
  viewProviders: [provideIcons({ lucideX })],
  selector: 'app-label-input',
  imports: [HlmBadge, HlmTooltip, NgIcon, LabelColorPipe],
  templateUrl: './label-input.html',
})
export class LabelInput {
  readonly labels = model<string[]>([]);

  protected onKeydown(event: KeyboardEvent): void {
    const input = event.target as HTMLInputElement;

    if (event.key === 'Enter' || event.key === ',') {
      event.preventDefault();
      this.commit(input);
    } else if (event.key === 'Backspace' && !input.value) {
      this.labels.update((current) => current.slice(0, -1));
    }
  }

  /** Texto digitado e não confirmado vira etiqueta ao sair do campo (ex.: clicar em ✓). */
  protected commit(input: HTMLInputElement): void {
    if (!input.value.trim()) return;
    this.labels.update((current) => normalizeLabels([...current, input.value]));
    input.value = '';
  }

  protected remove(label: string): void {
    this.labels.update((current) => current.filter((l) => l !== label));
  }
}
