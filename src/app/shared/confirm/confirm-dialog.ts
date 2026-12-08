import { Component, inject } from '@angular/core';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideCheck, lucideX } from '@ng-icons/lucide';
import { BrnDialogRef, injectBrnDialogContext } from '@spartan-ng/brain/dialog';
import { HlmAlertDialogImports } from '@spartan-ng/helm/alert-dialog';
import { HlmTooltip } from '@spartan-ng/helm/tooltip';

export interface ConfirmDialogContext {
  message: string;
  destructive: boolean;
}

@Component({
  selector: 'app-confirm-dialog',
  imports: [HlmAlertDialogImports, HlmTooltip, NgIcon],
  viewProviders: [provideIcons({ lucideCheck, lucideX })],
  templateUrl: './confirm-dialog.html',
})
export class ConfirmDialog {
  private readonly ref = inject<BrnDialogRef<boolean>>(BrnDialogRef);
  protected readonly context = injectBrnDialogContext<ConfirmDialogContext>();

  protected confirm(): void {
    this.ref.close(true);
  }
}
