import { TestBed } from '@angular/core/testing';
import { AppState, EMPTY_STATE } from '../models';
import { FakeStorageRepository, provideFakeStorage } from '../testing/fake-storage-repository';
import { AppStore } from './app-store';

describe('AppStore', () => {
  const initial: AppState = { ...EMPTY_STATE, lastProjectKey: 'OLD' };
  let store: AppStore;
  let repo: FakeStorageRepository;

  beforeEach(() => {
    const fake = provideFakeStorage(initial);
    repo = fake.repo;
    TestBed.configureTestingModule({ providers: [fake.provider] });
    store = TestBed.inject(AppStore);
  });

  it('inicia com o que o repositório carregou', () => {
    expect(store.state()).toEqual(initial);
  });

  it('update troca o estado e salva no repositório', () => {
    store.update((s) => ({ ...s, lastProjectKey: 'MG' }));
    TestBed.tick();

    expect(store.state().lastProjectKey).toBe('MG');
    expect(repo.saved.at(-1)?.lastProjectKey).toBe('MG');
  });
});
