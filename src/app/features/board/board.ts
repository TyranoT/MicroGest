import { Component, input } from '@angular/core';

@Component({
  selector: 'app-board',
  templateUrl: './board.html',
  styleUrl: './board.css',
})
export class Board {
  readonly key = input.required<string>();
}
