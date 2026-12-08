import { TestBed } from '@angular/core/testing';
import { ConfirmService } from './confirm.service';

describe('ConfirmService / ConfirmDialog', () => {
  let svc: ConfirmService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    svc = TestBed.inject(ConfirmService);
  });

  afterEach(() => {
    document.querySelectorAll('.cdk-overlay-container').forEach((c) => (c.innerHTML = ''));
  });

  const settle = () => new Promise((r) => setTimeout(r, 0));

  async function click(label: string) {
    await settle();
    (document.querySelector(`[aria-label="${label}"]`) as HTMLElement).click();
  }

  it('✓ resolve true', async () => {
    const p = svc.ask('Excluir MG-1?');
    await click('Confirmar');
    expect(await p).toBe(true);
  });

  it('✕ resolve false', async () => {
    const p = svc.ask('Excluir MG-1?');
    await click('Cancelar');
    expect(await p).toBe(false);
  });

  it('Esc resolve false', async () => {
    const p = svc.ask('x');
    await settle();
    document.activeElement?.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', keyCode: 27, bubbles: true }));
    expect(await p).toBe(false);
  });

  it('mostra a mensagem', async () => {
    svc.ask('Excluir MG-1?');
    await settle();
    expect(document.body.textContent).toContain('Excluir MG-1?');
  });

  it('com destructive, o ✓ usa a variante destrutiva', async () => {
    svc.ask('x', { destructive: true });
    await settle();
    expect(document.querySelector('[aria-label="Confirmar"]')?.className).toContain('destructive');
  });
});
