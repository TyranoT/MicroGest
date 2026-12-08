import { Issue } from '../models';
import { filterIssues } from './filter-issues';

describe('filterIssues', () => {
  const issue = (number: number, title: string) => ({ number, title }) as Issue;
  const list = [issue(4, 'Criar rota de projetos'), issue(7, 'Modal de issue'), issue(14, 'Drag-drop')];
  const numbers = (r: Issue[]) => r.map((i) => i.number);

  it('query vazia ou só espaços devolve tudo', () => {
    expect(numbers(filterIssues(list, 'MG', ''))).toEqual([4, 7, 14]);
    expect(numbers(filterIssues(list, 'MG', '   '))).toEqual([4, 7, 14]);
  });

  it('casa com o título sem diferenciar maiúsculas', () => {
    expect(numbers(filterIssues(list, 'MG', 'ROTA'))).toEqual([4]);
  });

  it('casa com a chave MG-4 sem pegar MG-14 por engano', () => {
    expect(numbers(filterIssues(list, 'MG', 'mg-4'))).toEqual([4]);
  });

  it('casa com o começo da chave', () => {
    expect(numbers(filterIssues(list, 'MG', 'mg-1'))).toEqual([14]);
  });
});
