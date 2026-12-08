import { TestBed } from '@angular/core/testing';
import { AppState, EMPTY_STATE, Issue } from '../models';
import { AppStore } from '../store/app-store';
import { provideFakeStorage } from '../testing/fake-storage-repository';
import { ProjectService } from './project.service';

describe('ProjectService', () => {
  let svc: ProjectService;
  let store: AppStore;

  function setup(initial: AppState = EMPTY_STATE) {
    TestBed.configureTestingModule({ providers: [provideFakeStorage(initial).provider] });
    svc = TestBed.inject(ProjectService);
    store = TestBed.inject(AppStore);
  }

  const input = { name: 'MicroGest', key: 'MG', color: '#f472b6' };

  it('cria projeto com nextNumber 1', () => {
    setup();
    const r = svc.create(input);
    expect(r.ok && r.project.nextNumber).toBe(1);
    expect(svc.projects().map((p) => p.key)).toEqual(['MG']);
  });

  it('converte a chave para maiúsculas e tira espaços', () => {
    setup();
    const r = svc.create({ ...input, key: ' mg ' });
    expect(r.ok && r.project.key).toBe('MG');
  });

  it('tira espaços do nome', () => {
    setup();
    const r = svc.create({ ...input, name: '  MicroGest  ' });
    expect(r.ok && r.project.name).toBe('MicroGest');
  });

  it.each(['M', 'ABCDEF', 'M1', 'M-G', ''])('recusa chave "%s" com key-format', (key) => {
    setup();
    expect(svc.create({ ...input, key })).toEqual({ ok: false, error: 'key-format' });
  });

  it('recusa chave repetida com key-taken, mesmo em minúsculas', () => {
    setup();
    svc.create(input);
    expect(svc.create({ ...input, name: 'Outro', key: 'mg' })).toEqual({ ok: false, error: 'key-taken' });
  });

  it('recusa nome vazio ou só espaços', () => {
    setup();
    expect(svc.create({ ...input, name: '   ' })).toEqual({ ok: false, error: 'name-empty' });
  });

  it('byKey encontra o projeto', () => {
    setup();
    svc.create(input);
    expect(svc.byKey('MG')?.name).toBe('MicroGest');
    expect(svc.byKey('XYZ')).toBeUndefined();
  });

  it('update troca nome e cor mas nunca a chave', () => {
    setup();
    const r = svc.create(input);
    if (!r.ok) throw new Error('setup');
    svc.update(r.project.id, { name: 'Novo', color: '#000000', key: 'ZZ' } as never);
    expect(svc.byKey('MG')).toMatchObject({ name: 'Novo', color: '#000000' });
    expect(svc.byKey('ZZ')).toBeUndefined();
  });

  it('update ignora nome vazio', () => {
    setup();
    const r = svc.create(input);
    if (!r.ok) throw new Error('setup');
    svc.update(r.project.id, { name: '  ' });
    expect(svc.byKey('MG')?.name).toBe('MicroGest');
  });

  it('remove apaga o projeto e as issues dele, e mantém as de outros projetos', () => {
    setup();
    const a = svc.create(input);
    const b = svc.create({ ...input, key: 'EST', name: 'Estudos' });
    if (!a.ok || !b.ok) throw new Error('setup');
    const issue = (projectId: string, id: string) => ({ id, projectId }) as Issue;
    store.update((s) => ({ ...s, issues: [issue(a.project.id, 'i1'), issue(b.project.id, 'i2')] }));

    svc.remove(a.project.id);

    expect(svc.projects().map((p) => p.key)).toEqual(['EST']);
    expect(store.state().issues.map((i) => i.id)).toEqual(['i2']);
  });

  it('remove limpa lastProjectKey se era o projeto removido', () => {
    setup();
    const r = svc.create(input);
    if (!r.ok) throw new Error('setup');
    svc.setLast('MG');
    expect(svc.lastKey()).toBe('MG');

    svc.remove(r.project.id);

    expect(svc.lastKey()).toBeNull();
  });
});
