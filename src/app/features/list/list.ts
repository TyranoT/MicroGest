import { Component, input } from '@angular/core';

@Component({
  selector: 'app-list',
  templateUrl: './list.html',
  styleUrl: './list.css',
})
export class List {
  readonly key = input.required<string>();
}
