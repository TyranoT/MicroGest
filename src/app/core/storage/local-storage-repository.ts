import { isPlatformBrowser } from '@angular/common';
import { Injectable, PLATFORM_ID, inject } from '@angular/core';
import { AppState, EMPTY_STATE } from '../models';
import { StorageRepository } from './storage-repository';

const STORAGE_KEY = 'microgest:v1';

@Injectable({ providedIn: 'root' })
export class LocalStorageRepository extends StorageRepository {
  private readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID));

  /** Nunca lança: storage bloqueado, JSON quebrado ou versão diferente viram EMPTY_STATE. */
  load(): AppState {
    if (!this.isBrowser) return EMPTY_STATE;

    let raw: string | null = null;
    try {
      raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return EMPTY_STATE;

      const parsed = JSON.parse(raw) as Partial<AppState>;
      if (isValidState(parsed)) return parsed;
    } catch (error) {
      console.warn('MicroGest: não foi possível ler o armazenamento', error);
    }

    if (raw) this.backup(raw);
    return EMPTY_STATE;
  }

  /** Nunca lança: cota estourada ou storage bloqueado só geram aviso no console. */
  save(state: AppState): void {
    if (!this.isBrowser) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (error) {
      console.warn('MicroGest: não foi possível salvar', error);
    }
  }

  /** Guarda o conteúdo ilegível antes que o primeiro save o sobrescreva. */
  private backup(raw: string): void {
    try {
      localStorage.setItem(`${STORAGE_KEY}:backup-${new Date().toISOString()}`, raw);
    } catch {
      // Sem espaço nem para o backup: não há mais o que fazer.
    }
  }
}

function isValidState(value: Partial<AppState>): value is AppState {
  return value.version === 1 && Array.isArray(value.projects) && Array.isArray(value.issues);
}
