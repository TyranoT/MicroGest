import { STATUSES } from '../core/models';
import { PRIORITY_META, STATUS_META, TYPE_META, issueKey } from './issue-meta';

describe('issue-meta', () => {
  it('issueKey monta MG-4', () => {
    expect(issueKey('MG', 4)).toBe('MG-4');
  });

  it('STATUS_META usa ○ ◐ ✓', () => {
    expect(STATUSES.map((s) => STATUS_META[s].symbol)).toEqual(['○', '◐', '✓']);
  });

  it('TYPE_META usa ◆ 🐞 ▲', () => {
    expect([TYPE_META.task, TYPE_META.bug, TYPE_META.story].map((m) => m.symbol)).toEqual(['◆', '🐞', '▲']);
  });

  it('PRIORITY_META usa ⇈ = ⇊ com vermelho, âmbar e verde', () => {
    const metas = [PRIORITY_META.high, PRIORITY_META.medium, PRIORITY_META.low];
    expect(metas.map((m) => m.symbol)).toEqual(['⇈', '=', '⇊']);
    expect(metas.map((m) => m.colorClass)).toEqual(['text-red-600', 'text-amber-600', 'text-green-600']);
  });

  it('todo símbolo tem um label em português para tooltip', () => {
    expect(STATUS_META.todo.label).toBe('A fazer');
    expect(TYPE_META.story.label).toBe('História');
    expect(PRIORITY_META.medium.label).toBe('Média');
  });
});
