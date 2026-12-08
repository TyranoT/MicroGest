import { HlmTooltip } from '@spartan-ng/helm/tooltip';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideFolderKanban, lucideKanban, lucideList } from '@ng-icons/lucide';
import { HlmButton } from '@spartan-ng/helm/button';
import { Component, computed, inject } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { UiState } from '../../../../core/ui/ui-state';

interface RailItem {
  icon: string;
  label: string;
  /** Caminho, ou null quando depende de um projeto aberto e não há nenhum. */
  path: string | null;
}

@Component({
  viewProviders: [provideIcons({ lucideFolderKanban, lucideKanban, lucideList })],
  imports: [HlmTooltip, NgIcon, HlmButton, RouterLink, RouterLinkActive],
  selector: 'app-sidebar',
  styleUrl: './sidebar.css',
  templateUrl: './sidebar.html',
})
export class Sidebar {
  private readonly ui = inject(UiState);

  protected readonly items = computed<RailItem[]>(() => {
    const key = this.ui.currentKey();
    return [
      { icon: 'lucideFolderKanban', label: 'Projetos', path: '/projects' },
      { icon: 'lucideKanban', label: 'Quadro', path: key ? `/p/${key}/board` : null },
      { icon: 'lucideList', label: 'Lista', path: key ? `/p/${key}/list` : null },
    ];
  });
}
