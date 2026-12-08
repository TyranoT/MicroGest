import { TestBed } from '@angular/core/testing';
import { Router, provideRouter, withComponentInputBinding } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { routes } from './app.routes';
import { EMPTY_STATE } from './core/models';
import { ProjectService } from './core/projects/project.service';
import { provideFakeStorage } from './core/testing/fake-storage-repository';
import { UiState } from './core/ui/ui-state';

describe('rotas', () => {
  let router: Router;
  let projects: ProjectService;

  async function setup(withProject: boolean, lastProjectKey: string | null = null) {
    TestBed.configureTestingModule({
      providers: [
        provideFakeStorage({ ...EMPTY_STATE, lastProjectKey }).provider,
        provideRouter(routes, withComponentInputBinding()),
      ],
    });
    projects = TestBed.inject(ProjectService);
    if (withProject) projects.create({ name: 'MicroGest', key: 'MG', color: '#f472b6' });
    router = TestBed.inject(Router);
    return RouterTestingHarness.create();
  }

  it('/ sem projetos vai para /projects', async () => {
    const harness = await setup(false);
    await harness.navigateByUrl('/');
    expect(router.url).toBe('/projects');
  });

  it('/ com lastProjectKey MG vai para /p/MG/board', async () => {
    const harness = await setup(true, 'MG');
    await harness.navigateByUrl('/');
    expect(router.url).toBe('/p/MG/board');
  });

  it('/ com lastProjectKey de projeto que não existe vai para /projects', async () => {
    const harness = await setup(false, 'MG');
    await harness.navigateByUrl('/');
    expect(router.url).toBe('/projects');
  });

  it('/p/XYZ/board sem projeto XYZ redireciona para /projects', async () => {
    const harness = await setup(true);
    await harness.navigateByUrl('/p/XYZ/board');
    expect(router.url).toBe('/projects');
  });

  it('abrir /p/MG/list grava lastProjectKey = MG', async () => {
    const harness = await setup(true);
    await harness.navigateByUrl('/p/MG/list');
    expect(router.url).toBe('/p/MG/list');
    expect(projects.lastKey()).toBe('MG');
  });

  it('rota desconhecida volta para o início', async () => {
    const harness = await setup(false);
    await harness.navigateByUrl('/qualquer/coisa');
    expect(router.url).toBe('/projects');
  });

  it('UiState.currentKey acompanha a URL e trocar de projeto limpa a busca', async () => {
    const harness = await setup(true);
    projects.create({ name: 'Estudos', key: 'EST', color: '#000' });
    const ui = TestBed.inject(UiState);

    await harness.navigateByUrl('/p/MG/board');
    expect(ui.currentKey()).toBe('MG');
    ui.query.set('rota');

    await harness.navigateByUrl('/p/EST/board');
    TestBed.tick();
    expect(ui.currentKey()).toBe('EST');
    expect(ui.query()).toBe('');

    await harness.navigateByUrl('/projects');
    expect(ui.currentKey()).toBeNull();
  });
});
