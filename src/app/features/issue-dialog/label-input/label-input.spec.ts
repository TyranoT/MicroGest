import { Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { LabelInput } from './label-input';

@Component({
  imports: [LabelInput],
  template: `<app-label-input [(labels)]="labels" />`,
})
class Host {
  readonly labels = signal<string[]>(['angular']);
}

describe('LabelInput', () => {
  let fixture: ComponentFixture<Host>;
  let input: HTMLInputElement;

  beforeEach(async () => {
    fixture = TestBed.createComponent(Host);
    await fixture.whenStable();
    input = fixture.nativeElement.querySelector('input');
  });

  async function key(k: string, value = input.value) {
    input.value = value;
    input.dispatchEvent(new KeyboardEvent('keydown', { key: k }));
    await fixture.whenStable();
  }

  it('Enter adiciona a etiqueta normalizada e limpa o campo', async () => {
    await key('Enter', ' #CSS ');
    expect(fixture.componentInstance.labels()).toEqual(['angular', 'css']);
    expect(input.value).toBe('');
  });

  it('vírgula também adiciona', async () => {
    await key(',', 'ui');
    expect(fixture.componentInstance.labels()).toEqual(['angular', 'ui']);
  });

  it('ignora etiqueta repetida', async () => {
    await key('Enter', 'Angular');
    expect(fixture.componentInstance.labels()).toEqual(['angular']);
  });

  it('Backspace com o campo vazio remove a última', async () => {
    await key('Backspace', '');
    expect(fixture.componentInstance.labels()).toEqual([]);
  });

  it('✕ remove a etiqueta', async () => {
    (fixture.nativeElement.querySelector('[aria-label="Remover angular"]') as HTMLElement).click();
    await fixture.whenStable();
    expect(fixture.componentInstance.labels()).toEqual([]);
  });

  it('texto não confirmado vira etiqueta ao sair do campo', async () => {
    input.value = 'bug';
    input.dispatchEvent(new Event('blur'));
    await fixture.whenStable();
    expect(fixture.componentInstance.labels()).toEqual(['angular', 'bug']);
    expect(input.value).toBe('');
  });

  it('as etiquetas são badges do Spartan', () => {
    expect(fixture.nativeElement.querySelector('[data-slot="badge"]')?.textContent).toContain('#angular');
  });
});
