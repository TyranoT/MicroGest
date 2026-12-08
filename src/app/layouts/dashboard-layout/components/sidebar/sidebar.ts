import { Component, computed, inject } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { UiState } from '../../../../core/ui/ui-state';

interface RailItem {
  symbol: string;
  label: string;
  /** Caminho, ou null quando depende de um projeto aberto e não há nenhum. */
  path: string | null;
}

@Component({
  imports: [RouterLink, RouterLinkActive],
  selector: 'app-sidebar',
  styleUrl: './sidebar.css',
  templateUrl: './sidebar.html',
})
export class Sidebar {
  private readonly ui = inject(UiState);

  protected readonly items = computed<RailItem[]>(() => {
    const key = this.ui.currentKey();
    return [
      { symbol: '☰', label: 'Projetos', path: '/projects' },
      { symbol: '▦', label: 'Quadro', path: key ? `/p/${key}/board` : null },
      { symbol: '≡', label: 'Lista', path: key ? `/p/${key}/list` : null },
    ];
  });
}
