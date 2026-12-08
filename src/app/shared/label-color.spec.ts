import { LABEL_PALETTE, LabelColorPipe, labelColor } from './label-color';

describe('labelColor', () => {
  it('é determinística', () => {
    expect(labelColor('angular')).toBe(labelColor('angular'));
  });

  it('sempre devolve uma cor da paleta', () => {
    for (const label of ['a', 'css', 'angular', 'bug-ui', '']) {
      expect(LABEL_PALETTE).toContain(labelColor(label));
    }
  });

  it('espalha nomes diferentes por várias cores', () => {
    const colors = new Set(['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'].map(labelColor));
    expect(colors.size).toBeGreaterThan(3);
  });

  it('o pipe usa a mesma função', () => {
    expect(new LabelColorPipe().transform('css')).toBe(labelColor('css'));
  });
});
