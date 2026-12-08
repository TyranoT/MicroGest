/** Etiquetas em minúsculas, sem '#' inicial, sem vazias e sem repetidas (mantém a ordem). */
export function normalizeLabels(labels: string[]): string[] {
  const cleaned = labels.map((l) => l.trim().replace(/^#+/, '').trim().toLowerCase()).filter(Boolean);
  return [...new Set(cleaned)];
}
