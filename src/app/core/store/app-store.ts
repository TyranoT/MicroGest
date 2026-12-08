import { Injectable, effect, inject, signal } from '@angular/core';
import { AppState } from '../models';
import { StorageRepository } from '../storage/storage-repository';

/** Estado inteiro do app num signal; salva no repositório sempre que muda. */
@Injectable({ providedIn: 'root' })
export class AppStore {
  private readonly repository = inject(StorageRepository);
  private readonly _state = signal<AppState>(this.repository.load());

  readonly state = this._state.asReadonly();

  constructor() {
    effect(() => this.repository.save(this._state()));
  }

  update(fn: (state: AppState) => AppState): void {
    this._state.update(fn);
  }
}
