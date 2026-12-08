import { PLATFORM_ID } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { AppState, EMPTY_STATE } from '../models';
import { LocalStorageRepository } from './local-storage-repository';

const sample: AppState = {
  version: 1,
  projects: [
    { id: 'p1', key: 'MG', name: 'MicroGest', color: '#f472b6', nextNumber: 2, createdAt: '2026-12-08T00:00:00.000Z' },
  ],
  issues: [
    {
      id: 'i1',
      projectId: 'p1',
      number: 1,
      title: 'Layout base',
      description: '',
      type: 'task',
      priority: 'low',
      status: 'done',
      labels: ['angular'],
      order: 0,
      createdAt: '2026-12-08T00:00:00.000Z',
      updatedAt: '2026-12-08T00:00:00.000Z',
    },
  ],
  lastProjectKey: 'MG',
};

describe('LocalStorageRepository', () => {
  let repo: LocalStorageRepository;

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({});
    repo = TestBed.inject(LocalStorageRepository);
  });

  it('retorna EMPTY_STATE quando não há nada salvo', () => {
    expect(repo.load()).toEqual(EMPTY_STATE);
  });

  it('salva e carrega o mesmo estado', () => {
    repo.save(sample);
    expect(repo.load()).toEqual(sample);
  });

  it('usa a chave microgest:v1', () => {
    repo.save(sample);
    expect(localStorage.getItem('microgest:v1')).not.toBeNull();
  });

  it('retorna EMPTY_STATE com JSON corrompido', () => {
    localStorage.setItem('microgest:v1', '{oops');
    expect(repo.load()).toEqual(EMPTY_STATE);
  });

  it('retorna EMPTY_STATE com version diferente de 1', () => {
    localStorage.setItem('microgest:v1', JSON.stringify({ ...sample, version: 2 }));
    expect(repo.load()).toEqual(EMPTY_STATE);
  });

  it('retorna EMPTY_STATE quando projects ou issues não são arrays', () => {
    localStorage.setItem('microgest:v1', JSON.stringify({ ...sample, issues: null }));
    expect(repo.load()).toEqual(EMPTY_STATE);
  });

  it('no servidor, load devolve EMPTY_STATE e save não faz nada', () => {
    localStorage.setItem('microgest:v1', JSON.stringify(sample));
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({ providers: [{ provide: PLATFORM_ID, useValue: 'server' }] });
    const serverRepo = TestBed.inject(LocalStorageRepository);

    expect(serverRepo.load()).toEqual(EMPTY_STATE);
    serverRepo.save({ ...sample, lastProjectKey: null });
    expect(JSON.parse(localStorage.getItem('microgest:v1')!).lastProjectKey).toBe('MG');
  });
});
