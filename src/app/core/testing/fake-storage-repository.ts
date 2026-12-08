import { Provider } from '@angular/core';
import { AppState, EMPTY_STATE } from '../models';
import { StorageRepository } from '../storage/storage-repository';

/** Repositório em memória para testes: registra cada estado salvo. */
export class FakeStorageRepository extends StorageRepository {
  readonly saved: AppState[] = [];

  constructor(public loaded: AppState = EMPTY_STATE) {
    super();
  }

  load(): AppState {
    return this.loaded;
  }

  save(state: AppState): void {
    this.saved.push(state);
  }
}

export function provideFakeStorage(initial: AppState = EMPTY_STATE): { repo: FakeStorageRepository; provider: Provider } {
  const repo = new FakeStorageRepository(initial);
  return { repo, provider: { provide: StorageRepository, useValue: repo } };
}
