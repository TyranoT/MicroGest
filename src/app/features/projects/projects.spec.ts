import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { ProjectService } from '../../core/projects/project.service';
import { provideFakeStorage } from '../../core/testing/fake-storage-repository';
import { ConfirmService } from '../../shared/confirm/confirm.service';
import { Projects } from './projects';

describe('Projects', () => {
  let fixture: ComponentFixture<Projects>;
  let el: HTMLElement;
  let projects: ProjectService;
  let router: Router;
  const confirmAsk = vi.fn();

  async function render(seed: { key: string; name: string }[] = []) {
    TestBed.configureTestingModule({
      imports: [Projects],
      providers: [provideRouter([]), provideFakeStorage().provider, { provide: ConfirmService, useValue: { ask: confirmAsk } }],
    });
    projects = TestBed.inject(ProjectService);
    for (const p of seed) projects.create({ ...p, color: '#f472b6' });
    router = TestBed.inject(Router);
    vi.spyOn(router, 'navigate').mockResolvedValue(true);
    fixture = TestBed.createComponent(Projects);
    el = fixture.nativeElement;
    await fixture.whenStable();
  }

  const byLabel = (label: string) => el.querySelector(`[aria-label="${label}"]`) as HTMLElement | null;

  async function type(label: string, value: string) {
    const input = byLabel(label) as HTMLInputElement;
    input.value = value;
    input.dispatchEvent(new Event('input'));
    await fixture.whenStable();
  }

  async function click(label: string) {
    byLabel(label)!.click();
    await fixture.whenStable();
  }

  async function fillAndSave(name: string, key: string) {
    await type('Nome', name);
    await type('Chave', key);
    await click('Salvar projeto');
  }

  it('sem projetos mostra só o botão Criar primeiro projeto', async () => {
    await render();
    expect(byLabel('Criar primeiro projeto')).not.toBeNull();
    expect(el.querySelectorAll('[data-project]').length).toBe(0);
  });

  it('criar válido navega para /p/MG/board', async () => {
    await render();
    await click('Criar primeiro projeto');
    await fillAndSave('MicroGest', 'mg');

    expect(projects.byKey('MG')).toBeDefined();
    expect(router.navigate).toHaveBeenCalledWith(['/p', 'MG', 'board']);
  });

  it('chave repetida mostra ⚠ "Chave já usada" e não navega', async () => {
    await render([{ key: 'MG', name: 'MicroGest' }]);
    await click('Novo projeto');
    await fillAndSave('Outro', 'MG');

    const warning = el.querySelector('[aria-label="Chave já usada"]');
    expect(warning?.textContent).toContain('⚠');
    expect(router.navigate).not.toHaveBeenCalled();
  });

  it('chave inválida mostra ⚠ "2 a 5 letras"', async () => {
    await render();
    await click('Criar primeiro projeto');
    await fillAndSave('X', 'M1');
    expect(el.querySelector('[aria-label="2 a 5 letras"]')).not.toBeNull();
  });

  it('lista os projetos com chave e nome', async () => {
    await render([
      { key: 'MG', name: 'MicroGest' },
      { key: 'EST', name: 'Estudos' },
    ]);
    const cards = [...el.querySelectorAll('[data-project]')].map((c) => c.getAttribute('data-project'));
    expect(cards).toEqual(['MG', 'EST']);
  });

  it('editar mantém a chave desabilitada e troca o nome', async () => {
    await render([{ key: 'MG', name: 'MicroGest' }]);
    await click('Editar MG');
    expect((byLabel('Chave') as HTMLInputElement).disabled).toBe(true);
    await type('Nome', 'Micro');
    await click('Salvar projeto');
    expect(projects.byKey('MG')?.name).toBe('Micro');
  });

  it('excluir pede confirmação e, se confirmado, some da grade', async () => {
    await render([{ key: 'MG', name: 'MicroGest' }]);
    confirmAsk.mockReset().mockResolvedValue(true);

    await click('Excluir MG');

    expect(confirmAsk).toHaveBeenCalledWith('Excluir MG e 0 issue(s)?', { destructive: true });
    expect(el.querySelectorAll('[data-project]').length).toBe(0);
  });

  it('excluir cancelado mantém o projeto', async () => {
    await render([{ key: 'MG', name: 'MicroGest' }]);
    confirmAsk.mockReset().mockResolvedValue(false);
    await click('Excluir MG');
    expect(projects.byKey('MG')).toBeDefined();
  });

  it('os campos do formulário usam o Input do Spartan', async () => {
    await render();
    await click('Criar primeiro projeto');
    expect(byLabel('Nome')?.getAttribute('data-slot')).toBe('input');
    expect(byLabel('Salvar projeto')?.getAttribute('data-slot')).toBe('button');
  });

  it('cada projeto é um Card do Spartan', async () => {
    await render([{ key: 'MG', name: 'MicroGest' }]);
    expect(el.querySelector('[data-project]')?.getAttribute('data-slot')).toBe('card');
  });
});
