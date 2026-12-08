import { TestBed } from '@angular/core/testing';
import { ProjectService } from '../../core/projects/project.service';
import { provideFakeStorage } from '../../core/testing/fake-storage-repository';
import { IssueDialog } from './issue-dialog.service';

describe('IssueDialog', () => {
  let dialog: IssueDialog;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideFakeStorage().provider] });
    TestBed.inject(ProjectService).create({ name: 'MicroGest', key: 'MG', color: '#f472b6' });
    dialog = TestBed.inject(IssueDialog);
  });

  afterEach(() => {
    document.querySelectorAll('.cdk-overlay-container').forEach((c) => (c.innerHTML = ''));
  });

  async function waitFor(check: () => boolean) {
    for (let i = 0; i < 50 && !check(); i++) await new Promise((r) => setTimeout(r, 10));
  }

  const titleInput = () => document.querySelector('[aria-label="Título"]');

  it('ao abrir, o foco vai para o título', async () => {
    dialog.openCreate('MG');
    await waitFor(() => document.activeElement === titleInput() && !!titleInput());
    expect(document.activeElement?.getAttribute('aria-label')).toBe('Título');
  });

  it('um único Esc fecha o modal recém-aberto', async () => {
    dialog.openCreate('MG');
    await waitFor(() => document.activeElement === titleInput() && !!titleInput());
    await new Promise((r) => setTimeout(r, 400));
    document.activeElement!.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', keyCode: 27, bubbles: true }));
    await waitFor(() => !document.querySelector('[role="dialog"]'));
    expect(document.querySelector('[role="dialog"]')).toBeNull();
  });

  it('o modal tem nome acessível "Nova issue"', async () => {
    dialog.openCreate('MG');
    await waitFor(() => !!document.querySelector('[role="dialog"]'));
    expect(document.querySelector('[role="dialog"]')?.getAttribute('aria-label')).toBe('Nova issue');
  });
});
