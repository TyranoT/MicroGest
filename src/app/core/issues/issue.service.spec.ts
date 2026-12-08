import { TestBed } from '@angular/core/testing';
import { Issue } from '../models';
import { ProjectService } from '../projects/project.service';
import { provideFakeStorage } from '../testing/fake-storage-repository';
import { IssueInput, IssueService } from './issue.service';
import { normalizeLabels } from './normalize-labels';

describe('normalizeLabels', () => {
  it('tira espaços, # e repetidos, e passa para minúsculas mantendo a ordem', () => {
    expect(normalizeLabels([' Angular', '#css', 'angular', '', 'CSS ', '  '])).toEqual(['angular', 'css']);
  });
});

describe('IssueService', () => {
  let svc: IssueService;
  let projects: ProjectService;
  let pid: string;

  const base: IssueInput = {
    title: 'Criar rota',
    description: '',
    type: 'task',
    priority: 'medium',
    status: 'todo',
    labels: [],
  };

  function create(overrides: Partial<IssueInput> = {}): Issue {
    const r = svc.create(pid, { ...base, ...overrides });
    if (!r.ok) throw new Error('create falhou');
    return r.issue;
  }

  const titles = (list: Issue[]) => list.map((i) => i.title);

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideFakeStorage().provider] });
    svc = TestBed.inject(IssueService);
    projects = TestBed.inject(ProjectService);
    const r = projects.create({ name: 'MicroGest', key: 'MG', color: '#f472b6' });
    if (!r.ok) throw new Error('setup');
    pid = r.project.id;
  });

  it('cria em sequência MG-1, MG-2 e incrementa nextNumber', () => {
    expect([create().number, create().number]).toEqual([1, 2]);
    expect(projects.byKey('MG')?.nextNumber).toBe(3);
  });

  it('não reutiliza número depois de excluir', () => {
    create();
    create();
    const third = create();
    svc.remove(third.id);
    expect(create().number).toBe(4);
  });

  it('recusa título vazio ou só espaços', () => {
    expect(svc.create(pid, { ...base, title: '   ' })).toEqual({ ok: false, error: 'title-empty' });
    expect(projects.byKey('MG')?.nextNumber).toBe(1);
  });

  it('tira espaços do título', () => {
    expect(create({ title: '  Criar rota  ' }).title).toBe('Criar rota');
  });

  it('nova issue vai para o fim da coluna do status', () => {
    create({ title: 'a' });
    create({ title: 'b' });
    expect(svc.columns(pid)().todo.map((i) => [i.title, i.order])).toEqual([
      ['a', 0],
      ['b', 1],
    ]);
  });

  it('create e update normalizam etiquetas', () => {
    const issue = create({ labels: ['Angular', '#angular', ' css '] });
    expect(issue.labels).toEqual(['angular', 'css']);
    svc.update(issue.id, { ...base, labels: ['#UI', 'ui'] });
    expect(svc.get(issue.id)?.labels).toEqual(['ui']);
  });

  it('update recusa título vazio e não altera a issue', () => {
    const issue = create();
    expect(svc.update(issue.id, { ...base, title: ' ' })).toEqual({ ok: false, error: 'title-empty' });
    expect(svc.get(issue.id)?.title).toBe('Criar rota');
  });

  it('update muda updatedAt e mantém createdAt', async () => {
    const issue = create();
    await new Promise((r) => setTimeout(r, 5));
    svc.update(issue.id, { ...base, title: 'Novo' });
    const updated = svc.get(issue.id)!;
    expect(updated.createdAt).toBe(issue.createdAt);
    expect(updated.updatedAt > issue.updatedAt).toBe(true);
  });

  it('update para outro status manda a issue para o fim da nova coluna', () => {
    create({ title: 'd', status: 'doing' });
    const a = create({ title: 'a' });
    svc.update(a.id, { ...base, title: 'a', status: 'doing' });
    expect(titles(svc.columns(pid)().doing)).toEqual(['d', 'a']);
  });

  it('move entre colunas muda o status e reindexa as duas colunas', () => {
    create({ title: 'a' });
    const b = create({ title: 'b' });
    create({ title: 'c' });
    create({ title: 'd', status: 'doing' });

    svc.move(b.id, 'doing', 0);

    const cols = svc.columns(pid)();
    expect(titles(cols.todo)).toEqual(['a', 'c']);
    expect(titles(cols.doing)).toEqual(['b', 'd']);
    expect(cols.todo.map((i) => i.order)).toEqual([0, 1]);
    expect(cols.doing.map((i) => i.order)).toEqual([0, 1]);
    expect(svc.get(b.id)?.status).toBe('doing');
  });

  it('move dentro da coluna reordena', () => {
    create({ title: 'a' });
    create({ title: 'b' });
    const c = create({ title: 'c' });
    svc.move(c.id, 'todo', 0);
    expect(titles(svc.columns(pid)().todo)).toEqual(['c', 'a', 'b']);
  });

  it('move com índice maior que a coluna vai para o fim', () => {
    const a = create({ title: 'a' });
    create({ title: 'd', status: 'done' });
    svc.move(a.id, 'done', 99);
    expect(titles(svc.columns(pid)().done)).toEqual(['d', 'a']);
  });

  it('columns sempre tem as três chaves, mesmo vazias', () => {
    expect(Object.keys(svc.columns(pid)())).toEqual(['todo', 'doing', 'done']);
  });

  it('forProject só traz issues do projeto', () => {
    create();
    const other = projects.create({ name: 'Estudos', key: 'EST', color: '#000' });
    if (!other.ok) throw new Error('setup');
    svc.create(other.project.id, base);
    expect(svc.forProject(pid)().length).toBe(1);
  });
});
