import { isPlatformBrowser } from '@angular/common';
import { Injectable, PLATFORM_ID, inject } from '@angular/core';
import { AppState, EMPTY_STATE } from '../models';
import { StorageRepository } from './storage-repository';

const STORAGE_KEY = 'microgest:v1';

@Injectable({ providedIn: 'root' })
export class LocalStorageRepository extends StorageRepository {
  private readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID));

  load(): AppState {
    if (!this.isBrowser) return EMPTY_STATE;

    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return EMPTY_STATE;

    try {
      const parsed = JSON.parse(raw) as Partial<AppState>;
      return isValidState(parsed) ? parsed : EMPTY_STATE;
    } catch {
      return EMPTY_STATE;
    }
  }

  save(state: AppState): void {
    if (!this.isBrowser) return;
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }
}

function isValidState(value: Partial<AppState>): value is AppState {
  return value.version === 1 && Array.isArray(value.projects) && Array.isArray(value.issues);
}
