import { Injectable, effect, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router } from '@angular/router';
import { filter, map } from 'rxjs';

const PROJECT_URL = /^\/p\/([A-Z]{2,5})\//;

function keyFromUrl(url: string): string | null {
  return PROJECT_URL.exec(url)?.[1] ?? null;
}

/** Estado de interface compartilhado entre barra superior e telas. */
@Injectable({ providedIn: 'root' })
export class UiState {
  private readonly router = inject(Router);

  /** Texto da busca do header; filtra quadro e lista do projeto atual. */
  readonly query = signal('');

  /** Chave do projeto aberto, lida da URL (/p/MG/...). */
  readonly currentKey = toSignal(
    this.router.events.pipe(
      filter((e): e is NavigationEnd => e instanceof NavigationEnd),
      map((e) => keyFromUrl(e.urlAfterRedirects)),
    ),
    { initialValue: keyFromUrl(this.router.url) },
  );

  constructor() {
    let previous = this.currentKey();
    effect(() => {
      const key = this.currentKey();
      if (key !== previous) {
        previous = key;
        this.query.set('');
      }
    });
  }
}
