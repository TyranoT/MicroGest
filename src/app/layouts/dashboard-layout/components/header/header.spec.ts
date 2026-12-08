import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { ProjectService } from '../../../../core/projects/project.service';
import { provideFakeStorage } from '../../../../core/testing/fake-storage-repository';
import { UiState } from '../../../../core/ui/ui-state';
import { IssueDialog } from '../../../../features/issue-dialog/issue-dialog.service';
import { Header } from './header';

describe('Header', () => {
  const currentKey = signal<string | null>(null);
  const query = signal('');
  const dialog = { openCreate: vi.fn(), openEdit: vi.fn() };

  async function render() {
    await TestBed.configureTestingModule({
      imports: [Header],
      providers: [
        provideRouter([]),
        provideFakeStorage().provider,
        { provide: UiState, useValue: { currentKey, query } },
        { provide: IssueDialog, useValue: dialog },
      ],
    }).compileComponents();
    TestBed.inject(ProjectService).create({ name: 'MicroGest', key: 'MG', color: '#f472b6' });
    const fixture = TestBed.createComponent(Header);
    await fixture.whenStable();
    return { fixture, el: fixture.nativeElement as HTMLElement };
  }

  beforeEach(() => {
    currentKey.set(null);
    query.set('');
    dialog.openCreate.mockReset();
  });

  it('não tem mais os links Dashboard/Servers/Monitoring', async () => {
    const { el } = await render();
    expect(el.textContent).not.toContain('Servers');
    expect(el.textContent).not.toContain('Monitoring');
  });

  it('sem projeto atual, não mostra busca e o ＋ fica desabilitado', async () => {
    const { el } = await render();
    expect(el.querySelector('input[type="search"]')).toBeNull();
    const plus = el.querySelector('[aria-label="Nova issue"]') as HTMLButtonElement;
    expect(plus.getAttribute('aria-disabled')).toBe('true');
    expect(plus.hasAttribute('disabled')).toBe(false); // tooltip precisa de hover/foco
    plus.click();
    expect(dialog.openCreate).not.toHaveBeenCalled();
  });

  it('com projeto atual, mostra a chave no seletor e a busca escreve em UiState.query', async () => {
    currentKey.set('MG');
    const { fixture, el } = await render();

    expect(el.querySelector('[aria-label="Trocar projeto"]')?.textContent).toContain('MG');

    const input = el.querySelector('input[type="search"]') as HTMLInputElement;
    input.value = 'rota';
    input.dispatchEvent(new Event('input'));
    await fixture.whenStable();
    expect(query()).toBe('rota');
  });

  it('o ＋ abre o modal de criação no projeto atual', async () => {
    currentKey.set('MG');
    const { el } = await render();
    (el.querySelector('[aria-label="Nova issue"]') as HTMLButtonElement).click();
    expect(dialog.openCreate).toHaveBeenCalledWith('MG');
  });

  it('o ＋ é um botão do Spartan', async () => {
    currentKey.set('MG');
    const { el } = await render();
    expect(el.querySelector('[aria-label="Nova issue"]')?.getAttribute('data-slot')).toBe('button');
  });

  it('a busca usa o Input do Spartan', async () => {
    currentKey.set('MG');
    const { el } = await render();
    expect(el.querySelector('input[type="search"]')?.getAttribute('data-slot')).toBe('input');
  });

  it('o seletor abre o Dropdown Menu do Spartan com os projetos', async () => {
    currentKey.set('MG');
    const { fixture } = await render();
    (document.querySelector('[aria-label="Trocar projeto"]') as HTMLElement).click();
    await fixture.whenStable();
    const menu = document.querySelector('[role="menu"]');
    expect(menu?.getAttribute('data-slot')).toBe('dropdown-menu');
    expect(menu?.textContent).toContain('MicroGest');
  });
});
