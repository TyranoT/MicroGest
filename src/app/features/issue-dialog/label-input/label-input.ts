import { Component, model } from '@angular/core';
import { normalizeLabels } from '../../../core/issues/normalize-labels';
import { LabelColorPipe } from '../../../shared/label-color';

/** Campo de etiquetas em chips: Enter ou vírgula adiciona, ✕ ou Backspace remove. */
@Component({
  selector: 'app-label-input',
  imports: [LabelColorPipe],
  templateUrl: './label-input.html',
})
export class LabelInput {
  readonly labels = model<string[]>([]);

  protected onKeydown(event: KeyboardEvent): void {
    const input = event.target as HTMLInputElement;

    if (event.key === 'Enter' || event.key === ',') {
      event.preventDefault();
      if (input.value.trim()) {
        this.labels.update((current) => normalizeLabels([...current, input.value]));
        input.value = '';
      }
    } else if (event.key === 'Backspace' && !input.value) {
      this.labels.update((current) => current.slice(0, -1));
    }
  }

  protected remove(label: string): void {
    this.labels.update((current) => current.filter((l) => l !== label));
  }
}
