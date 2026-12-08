import { Injectable, inject } from '@angular/core';
import { HlmDialogService } from '@spartan-ng/helm/dialog';
import { firstValueFrom } from 'rxjs';
import { ConfirmDialog, ConfirmDialogContext } from './confirm-dialog';

/** Confirmação com o Alert Dialog do Spartan, no lugar do confirm() nativo. */
@Injectable({ providedIn: 'root' })
export class ConfirmService {
  private readonly dialog = inject(HlmDialogService);

  /** Abre o Alert Dialog; resolve true só no ✓. ✕, Esc ou clique fora → false. */
  async ask(message: string, options: { destructive?: boolean } = {}): Promise<boolean> {
    const ref = this.dialog.open<boolean, ConfirmDialogContext>(ConfirmDialog, {
      context: { message, destructive: options.destructive ?? false },
      role: 'alertdialog',
      ariaLabel: message,
      showCloseButton: false,
      contentClass: 'sm:max-w-sm',
    });
    return (await firstValueFrom(ref.closed$)) === true;
  }
}
