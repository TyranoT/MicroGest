import { IssuePriority, IssueStatus, IssueType } from '../core/models';

/** Símbolo exibido na tela, texto completo (tooltip/aria-label) e cor. */
export interface SymbolMeta {
  symbol: string;
  label: string;
  colorClass: string;
}

export const STATUS_META: Record<IssueStatus, SymbolMeta> = {
  todo: { symbol: '○', label: 'A fazer', colorClass: 'text-slate-500' },
  doing: { symbol: '◐', label: 'Fazendo', colorClass: 'text-sky-600' },
  done: { symbol: '✓', label: 'Feito', colorClass: 'text-green-600' },
};

export const TYPE_META: Record<IssueType, SymbolMeta> = {
  task: { symbol: '◆', label: 'Tarefa', colorClass: 'text-sky-600' },
  bug: { symbol: '🐞', label: 'Bug', colorClass: 'text-red-600' },
  story: { symbol: '▲', label: 'História', colorClass: 'text-green-600' },
};

export const PRIORITY_META: Record<IssuePriority, SymbolMeta> = {
  high: { symbol: '⇈', label: 'Alta', colorClass: 'text-red-600' },
  medium: { symbol: '=', label: 'Média', colorClass: 'text-amber-600' },
  low: { symbol: '⇊', label: 'Baixa', colorClass: 'text-green-600' },
};

export function issueKey(projectKey: string, issueNumber: number): string {
  return `${projectKey}-${issueNumber}`;
}
