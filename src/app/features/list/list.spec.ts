import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { IssueInput, IssueService } from '../../core/issues/issue.service';
import { Issue } from '../../core/models';
import { ProjectService } from '../../core/projects/project.service';
import { provideFakeStorage } from '../../core/testing/fake-storage-repository';
import { UiState } from '../../core/ui/ui-state';
import { IssueDialog } from '../issue-dialog/issue-dialog.service';
import { List } from './list';

describe('List', () => {
  let fixture: ComponentFixture<List>;
  let el: HTMLElement;
  let issues: IssueService;
  let pid: string;
  const dialog = { openCreate: vi.fn(), openEdit: vi.fn() };

  const base: IssueInput = { title: '', description: '', type: 'task', priority: 'medium', status: 'todo', labels: [] };

  function add(title: string, overrides: Partial<IssueInput> = {}): Issue {
    const r = issues.create(pid, { ...base, title, ...overrides });
    if (!r.ok) throw new Error('setup');
    return r.issue;
  }

  beforeEach(() => {
    dialog.openCreate.mockReset();
    dialog.openEdit.mockReset();
    TestBed.configureTestingModule({
      imports: [List],
      providers: [provideRouter([]), provideFakeStorage().provider, { provide: IssueDialog, useValue: dialog }],
    });
    const p = TestBed.inject(ProjectService).create({ name: 'MicroGest', key: 'MG', color: '#f472b6' });
    if (!p.ok) throw new Error('setup');
    pid = p.project.id;
    issues = TestBed.inject(IssueService);
    fixture = TestBed.createComponent(List);
    fixture.componentRef.setInput('key', 'MG');
    el = fixture.nativeElement;
  });

  const rowKeys = () => [...el.querySelectorAll('tbody tr')].map((r) => r.querySelector('[data-key]')?.textContent?.trim());

  async function sortBy(label: string) {
    (el.querySelector(`th [aria-label="${label}"]`) as HTMLElement).click();
    await fixture.whenStable();
  }

  it('ordem padrão: número decrescente', async () => {
    add('a');
    add('b');
    add('c');
    await fixture.whenStable();
    expect(rowKeys()).toEqual(['MG-3', 'MG-2', 'MG-1']);
  });

  it('clicar em prioridade ordena alta→baixa; clicar de novo inverte', async () => {
    add('a', { priority: 'low' });
    add('b', { priority: 'high' });
    add('c', { priority: 'medium' });
    await fixture.whenStable();

    await sortBy('Ordenar por prioridade');
    expect(rowKeys()).toEqual(['MG-2', 'MG-3', 'MG-1']);

    await sortBy('Ordenar por prioridade');
    expect(rowKeys()).toEqual(['MG-1', 'MG-3', 'MG-2']);
  });

  it('clicar em status ordena a fazer → fazendo → feito', async () => {
    add('a', { status: 'done' });
    add('b', { status: 'todo' });
    add('c', { status: 'doing' });
    await fixture.whenStable();
    await sortBy('Ordenar por status');
    expect(rowKeys()).toEqual(['MG-2', 'MG-3', 'MG-1']);
  });

  it('clicar em título ordena alfabeticamente', async () => {
    add('banana');
    add('abacaxi');
    await fixture.whenStable();
    await sortBy('Ordenar por título');
    expect(rowKeys()).toEqual(['MG-2', 'MG-1']);
  });

  it('a busca filtra as linhas', async () => {
    add('Criar rota');
    add('Modal');
    TestBed.inject(UiState).query.set('modal');
    await fixture.whenStable();
    expect(rowKeys()).toEqual(['MG-2']);
  });

  it('clicar na linha abre o modal de edição', async () => {
    const a = add('a');
    await fixture.whenStable();
    (el.querySelector('tbody tr') as HTMLElement).click();
    expect(dialog.openEdit).toHaveBeenCalledWith(a.id);
  });

  it('lista vazia mostra ＋ que abre o modal de criação', async () => {
    await fixture.whenStable();
    expect(el.querySelector('table')).toBeNull();
    (el.querySelector('[aria-label="Nova issue"]') as HTMLElement).click();
    expect(dialog.openCreate).toHaveBeenCalledWith('MG');
  });

  it('a lista usa a Table do Spartan', async () => {
    add('a');
    await fixture.whenStable();
    expect(el.querySelector('[data-slot="table"]')).not.toBeNull();
    expect(el.querySelectorAll('[data-slot="table-row"]').length).toBe(2);
  });
});
