import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { UiState } from '../../../../core/ui/ui-state';
import { Sidebar } from './sidebar';

describe('Sidebar', () => {
  const currentKey = signal<string | null>(null);

  async function render() {
    await TestBed.configureTestingModule({
      imports: [Sidebar],
      providers: [provideRouter([]), { provide: UiState, useValue: { currentKey, query: signal('') } }],
    }).compileComponents();
    const fixture = TestBed.createComponent(Sidebar);
    await fixture.whenStable();
    return fixture.nativeElement as HTMLElement;
  }

  const link = (el: HTMLElement, label: string) => el.querySelector(`[aria-label="${label}"]`) as HTMLElement;

  it('mostra os três atalhos com aria-label', async () => {
    currentKey.set(null);
    const el = await render();
    for (const label of ['Projetos', 'Quadro', 'Lista']) {
      expect(link(el, label)).not.toBeNull();
    }
  });

  it('os atalhos não usam mais title nativo', async () => {
    currentKey.set('MG');
    const el = await render();
    expect(link(el, 'Quadro').hasAttribute('title')).toBe(false);
  });

  it('sem projeto atual, quadro e lista ficam desabilitados', async () => {
    currentKey.set(null);
    const el = await render();
    expect(link(el, 'Quadro').getAttribute('aria-disabled')).toBe('true');
    expect(link(el, 'Lista').getAttribute('aria-disabled')).toBe('true');
    expect(link(el, 'Projetos').getAttribute('aria-disabled')).toBeNull();
  });

  it('com projeto atual, quadro e lista apontam para o projeto', async () => {
    currentKey.set('MG');
    const el = await render();
    expect(link(el, 'Quadro').getAttribute('href')).toBe('/p/MG/board');
    expect(link(el, 'Lista').getAttribute('href')).toBe('/p/MG/list');
    expect(link(el, 'Quadro').getAttribute('aria-disabled')).toBeNull();
  });

  it('atalhos desabilitados continuam com hover/foco para o tooltip', async () => {
    currentKey.set(null);
    const el = await render();
    expect(link(el, 'Quadro').hasAttribute('disabled')).toBe(false);
    expect(link(el, 'Lista').hasAttribute('disabled')).toBe(false);
  });
});
