import { BrnDialogRef } from '@spartan-ng/brain/dialog';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { IssueService } from '../../../core/issues/issue.service';
import { ProjectService } from '../../../core/projects/project.service';
import { provideFakeStorage } from '../../../core/testing/fake-storage-repository';
import { ConfirmService } from '../../../shared/confirm/confirm.service';
import { ISSUE_FORM_DATA, IssueFormData } from '../issue-dialog.service';
import { IssueForm } from './issue-form';

describe('IssueForm', () => {
  let fixture: ComponentFixture<IssueForm>;
  let el: HTMLElement;
  let issues: IssueService;
  let pid: string;
  const close = vi.fn();
  const confirmAsk = vi.fn();
  let dialogData: IssueFormData;

  function setup() {
    close.mockReset();
    confirmAsk.mockReset();
    TestBed.configureTestingModule({
      providers: [
        provideFakeStorage().provider,
        { provide: BrnDialogRef, useValue: { close } },
        { provide: ISSUE_FORM_DATA, useFactory: () => dialogData },
        { provide: ConfirmService, useValue: { ask: confirmAsk } },
      ],
    });
    const p = TestBed.inject(ProjectService).create({ name: 'MicroGest', key: 'MG', color: '#f472b6' });
    if (!p.ok) throw new Error('setup');
    pid = p.project.id;
    issues = TestBed.inject(IssueService);
  }

  async function render(data: IssueFormData) {
    dialogData = data;
    fixture = TestBed.createComponent(IssueForm);
    el = fixture.nativeElement;
    await fixture.whenStable();
  }

  const byLabel = (label: string) => el.querySelector(`[aria-label="${label}"]`) as HTMLElement;

  async function typeTitle(value: string) {
    const input = byLabel('Título') as HTMLInputElement;
    input.value = value;
    input.dispatchEvent(new Event('input'));
    await fixture.whenStable();
  }

  async function click(label: string) {
    byLabel(label).click();
    await fixture.whenStable();
  }

  it('no modo create, salvar com título válido cria a issue e fecha', async () => {
    setup();
    await render({ mode: 'create', projectKey: 'MG', status: 'doing' });
    await typeTitle('Criar rota');
    await click('Bug');
    await click('Alta');
    await click('Salvar');

    const [created] = issues.forProject(pid)();
    expect(created).toMatchObject({ title: 'Criar rota', type: 'bug', priority: 'high', status: 'doing', number: 1 });
    expect(close).toHaveBeenCalled();
  });

  it('título só com espaços deixa o ✓ desabilitado', async () => {
    setup();
    await render({ mode: 'create', projectKey: 'MG' });
    await typeTitle('   ');
    expect(byLabel('Salvar').getAttribute('aria-disabled')).toBe('true');
    expect(byLabel('Salvar').hasAttribute('disabled')).toBe(false); // tooltip precisa de hover/foco
    await click('Salvar');
    expect(issues.forProject(pid)().length).toBe(0);
  });

  it('no modo create não mostra o 🗑', async () => {
    setup();
    await render({ mode: 'create', projectKey: 'MG' });
    expect(byLabel('Excluir issue')).toBeNull();
  });

  it('no modo edit, carrega os valores e salvar chama update', async () => {
    setup();
    const r = issues.create(pid, {
      title: 'Antigo',
      description: 'desc',
      type: 'story',
      priority: 'low',
      status: 'todo',
      labels: ['ui'],
    });
    if (!r.ok) throw new Error('setup');
    await render({ mode: 'edit', projectKey: 'MG', issueId: r.issue.id });

    expect((byLabel('Título') as HTMLInputElement).value).toBe('Antigo');
    expect((el.querySelector('button[aria-label="História"]') as HTMLElement).getAttribute('aria-pressed')).toBe('true');
    expect(el.textContent).toContain('MG-1');

    await typeTitle('Novo');
    await click('Fazendo');
    await click('Salvar');

    expect(issues.get(r.issue.id)).toMatchObject({ title: 'Novo', status: 'doing', labels: ['ui'], description: 'desc' });
    expect(close).toHaveBeenCalled();
  });

  it('🗑 com confirmação remove a issue e fecha', async () => {
    setup();
    const r = issues.create(pid, { title: 'x', description: '', type: 'task', priority: 'medium', status: 'todo', labels: [] });
    if (!r.ok) throw new Error('setup');
    await render({ mode: 'edit', projectKey: 'MG', issueId: r.issue.id });
    confirmAsk.mockResolvedValue(true);

    await click('Excluir issue');

    expect(confirmAsk).toHaveBeenCalledWith('Excluir MG-1?', { destructive: true });
    expect(issues.get(r.issue.id)).toBeUndefined();
    expect(close).toHaveBeenCalled();
  });

  it('🗑 cancelado não remove', async () => {
    setup();
    const r = issues.create(pid, { title: 'x', description: '', type: 'task', priority: 'medium', status: 'todo', labels: [] });
    if (!r.ok) throw new Error('setup');
    await render({ mode: 'edit', projectKey: 'MG', issueId: r.issue.id });
    confirmAsk.mockResolvedValue(false);

    await click('Excluir issue');

    expect(issues.get(r.issue.id)).toBeDefined();
    expect(close).not.toHaveBeenCalled();
  });

  it('clicar no tipo já selecionado não deixa o campo vazio', async () => {
    setup();
    await render({ mode: 'create', projectKey: 'MG' });
    await click('Tarefa');
    await click('Tarefa');
    await typeTitle('x');
    await click('Salvar');
    expect(issues.forProject(pid)()[0].type).toBe('task');
  });

  it('tipo, prioridade e status usam o Toggle Group do Spartan', async () => {
    setup();
    await render({ mode: 'create', projectKey: 'MG' });
    expect(el.querySelectorAll('[data-slot="toggle-group"]').length).toBe(3);
  });

  it('mostra título do modal, rótulos dos grupos e o nome do item marcado', async () => {
    setup();
    await render({ mode: 'create', projectKey: 'MG' });
    const text = el.textContent ?? '';
    for (const t of ['Nova issue', 'Tipo', 'Prioridade', 'Status', 'Tarefa', 'Média', 'A fazer']) expect(text).toContain(t);
    await click('Bug');
    expect(el.querySelector('[data-selected="type"]')?.textContent?.trim()).toBe('Bug');
  });

  it('os campos de texto têm placeholders com palavras', async () => {
    setup();
    await render({ mode: 'create', projectKey: 'MG' });
    expect(byLabel('Título').getAttribute('placeholder')).toBe('Título');
    expect(byLabel('Descrição').getAttribute('placeholder')).toBe('¶ Descrição');
    expect(byLabel('Etiquetas').getAttribute('placeholder')).toBe('# Etiquetas (Enter)');
  });
});
