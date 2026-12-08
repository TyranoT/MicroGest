import { Pipe, PipeTransform } from '@angular/core';

/** Classes Tailwind completas (literais) para o Tailwind não descartá-las no build. */
export const LABEL_PALETTE: readonly string[] = [
  'bg-pink-100 text-pink-800',
  'bg-sky-100 text-sky-800',
  'bg-lime-100 text-lime-800',
  'bg-amber-100 text-amber-800',
  'bg-violet-100 text-violet-800',
  'bg-teal-100 text-teal-800',
  'bg-orange-100 text-orange-800',
  'bg-indigo-100 text-indigo-800',
];

/** A mesma etiqueta sempre recebe a mesma cor da paleta. */
export function labelColor(label: string): string {
  let hash = 0;
  for (const char of label) {
    hash = (hash * 31 + char.charCodeAt(0)) >>> 0;
  }
  return LABEL_PALETTE[hash % LABEL_PALETTE.length];
}

@Pipe({ name: 'labelColor' })
export class LabelColorPipe implements PipeTransform {
  transform(label: string): string {
    return labelColor(label);
  }
}
