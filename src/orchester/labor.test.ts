import { describe, expect, it } from 'vitest';
import { parseAkkordsymbol } from '../jazz/akkordsymbol';
import { germanNameWithOctave } from '../model/pitch';
import { analysiere, BESETZUNGEN, LABOR_VORLAGEN, tonOptionen, vorlageBelegung } from './labor';

describe('Orchesterlabor', () => {
  it('bietet je Instrument nur Akkordtöne im Umfang an', () => {
    const c = parseAkkordsymbol('C')!;
    expect(tonOptionen('pauken', c).map(germanNameWithOctave)).toEqual(['E', 'G', 'c', 'e', 'g']);
    expect(tonOptionen('violine', parseAkkordsymbol('G7')!).every((p) => ['G', 'B', 'D', 'F'].includes(p.step))).toBe(true);
  });

  it('jede Vorlage lässt sich vollständig laden', () => {
    for (const v of LABOR_VORLAGEN) {
      const { besetzung, belegung } = vorlageBelegung(v);
      const gesetzt = belegung.filter(Boolean).length;
      expect(gesetzt, v.id).toBe(Object.keys(v.toene).length);
      for (const label of Object.keys(v.toene)) expect(besetzung.plaetze.some((p) => p.label === label), `${v.id}: ${label}`).toBe(true);
    }
  });

  it('die guten Vorlagen haben keine Warnungen, die Fehlersuche schon', () => {
    for (const v of LABOR_VORLAGEN) {
      const { besetzung, akkord, belegung } = vorlageBelegung(v);
      const w = analysiere(besetzung.plaetze, belegung, akkord).hinweise.filter((h) => h.art === 'warnung').map((h) => h.text);
      if (v.id === 'mulm') {
        expect(w.some((t) => /Tiefe zu eng/.test(t))).toBe(true);
        expect(w.some((t) => /Loch/.test(t))).toBe(true);
      } else expect(w, v.id).toEqual([]);
    }
  });

  it('erkennt fehlende Terz und Quartsextakkord', () => {
    const b = BESETZUNGEN[0];
    const c = parseAkkordsymbol('C')!;
    const ton = (id: string, name: string) => tonOptionen(id, c).find((p) => germanNameWithOctave(p) === name)!;
    const bel = b.plaetze.map((pl) => (pl.label === 'Vc.' ? ton('violoncello', 'g') : pl.label === 'Vl. I' ? ton('violine', 'c″') : pl.label === 'Va.' ? ton('viola', 'g′') : null));
    const texte = analysiere(b.plaetze, bel, c).hinweise.map((h) => h.text).join(' ');
    expect(texte).toMatch(/Terz fehlt/);
    expect(texte).toMatch(/Quartsext/);
  });
});
