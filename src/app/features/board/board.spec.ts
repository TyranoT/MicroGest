import { CdkDragDrop } from '@angular/cdk/drag-drop';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { IssueInput, IssueService } from '../../core/issues/issue.service';
import { Issue } from '../../core/models';
import { ProjectService } from '../../core/projects/project.service';
import { provideFakeStorage } from '../../core/testing/fake-storage-repository';
import { UiState } from '../../core/ui/ui-state';
import { IssueDialog } from '../issue-dialog/issue-dialog.service';
import { Board } from './board';

describe('Board', () => {
  let fixture: ComponentFixture<Board>;
  let el: HTMLElement;
  let issues: IssueService;
  let ui: UiState;
  let pid: string;
  const dialog = { openCreate: vi.fn(), openEdit: vi.fn() };

  const base: IssueInput = { title: '', description: '', type: 'task', priority: 'medium', status: 'todo', labels: [] };

  function add(title: string, status: Issue['status'] = 'todo'): Issue {
    const r = issues.create(pid, { ...base, title, status });
    if (!r.ok) throw new Error('setup');
    return r.issue;
  }

  beforeEach(async () => {
    dialog.openCreate.mockReset();
    dialog.openEdit.mockReset();
    TestBed.configureTestingModule({
      imports: [Board],
      providers: [provideRouter([]), provideFakeStorage().provider, { provide: IssueDialog, useValue: dialog }],
    });
    const p = TestBed.inject(ProjectService).create({ name: 'MicroGest', key: 'MG', color: '#f472b6' });
    if (!p.ok) throw new Error('setup');
    pid = p.project.id;
    issues = TestBed.inject(IssueService);
    ui = TestBed.inject(UiState);

    fixture = TestBed.createComponent(Board);
    fixture.componentRef.setInput('key', 'MG');
    el = fixture.nativeElement;
  });

  const column = (status: string) => el.querySelector(`[data-status="${status}"]`) as HTMLElement;
  const cardTitles = (status: string) =>
    [...column(status).querySelectorAll('[data-issue]')].map((c) => c.querySelector('[data-title]')?.textContent?.trim());

  it('renderiza três colunas com símbolo e contagem', async () => {
    add('a');
    add('b');
    add('c', 'done');
    await fixture.whenStable();

    expect(column('todo').querySelector('[data-count]')?.textContent?.trim()).toBe('2');
    expect(column('doing').querySelector('[data-count]')?.textContent?.trim()).toBe('0');
    expect(column('done').querySelector('[data-count]')?.textContent?.trim()).toBe('1');
    expect(column('todo').querySelector('[aria-label="A fazer"]')?.textContent).toContain('○');
  });

  it('o card mostra a chave, o tipo e a prioridade com tooltip', async () => {
    add('Criar rota');
    await fixture.whenStable();
    const card = column('todo').querySelector('[data-issue]') as HTMLElement;
    expect(card.textContent).toContain('MG-1');
    expect(card.querySelector('[aria-label="Tarefa"]')?.textContent).toContain('◆');
    expect(card.querySelector('[aria-label="Média"]')?.textContent).toContain('=');
  });

  it('com busca, mostra só as issues filtradas e desliga o arrastar', async () => {
    add('Criar rota');
    add('Modal');
    ui.query.set('rota');
    await fixture.whenStable();

    expect(cardTitles('todo')).toEqual(['Criar rota']);
    expect(fixture.componentInstance['dragDisabled']()).toBe(true);
  });

  it('sem busca, o arrastar fica ligado', async () => {
    await fixture.whenStable();
    expect(fixture.componentInstance['dragDisabled']()).toBe(false);
  });

  it('soltar um card chama move com o status e o índice de destino', async () => {
    const a = add('a');
    add('d', 'doing');
    await fixture.whenStable();

    const drop = { item: { data: a.id }, currentIndex: 1 } as unknown as CdkDragDrop<Issue["status"]>;
    fixture.componentInstance['onDrop'](drop, 'doing');
    await fixture.whenStable();

    expect(cardTitles('doing')).toEqual(['d', 'a']);
    expect(cardTitles('todo')).toEqual([]);
  });

  it('clicar no card abre o modal de edição', async () => {
    const a = add('a');
    await fixture.whenStable();
    (column('todo').querySelector('[data-issue]') as HTMLElement).click();
    expect(dialog.openEdit).toHaveBeenCalledWith(a.id);
  });

  it('o ＋ da coluna abre o modal de criação no projeto', async () => {
    await fixture.whenStable();
    (column('todo').querySelector('[aria-label="Nova issue"]') as HTMLElement).click();
    expect(dialog.openCreate).toHaveBeenCalledWith('MG', 'todo');
  });

  it('o card de issue usa o Card do Spartan e continua arrastável', async () => {
    add('a');
    await fixture.whenStable();
    const card = column('todo').querySelector('[data-issue]') as HTMLElement;
    expect(card.querySelector('[data-slot="card"]')).not.toBeNull();
    expect(card.classList).toContain('cdk-drag');
  });
});
