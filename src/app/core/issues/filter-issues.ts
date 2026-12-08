import { issueKey } from '../../shared/issue-meta';
import { Issue } from '../models';

/** Busca simples: título contém o texto, ou a chave (MG-4) começa com ele. Sem diferenciar maiúsculas. */
export function filterIssues(issues: Issue[], projectKey: string, query: string): Issue[] {
  const q = query.trim().toLowerCase();
  if (!q) return issues;

  return issues.filter(
    (i) => i.title.toLowerCase().includes(q) || issueKey(projectKey, i.number).toLowerCase().startsWith(q),
  );
}
