import { describe, expect, it } from 'vitest';
import { KLANG_SAMPLES, SCHLAGWERK_KLAENGE } from '../audio/klangSamples';
import { EINTRAEGE } from '../lexikon/lexikon';
import { INSTRUMENTE, instrument, klingend, notiert, partiturRang } from '../model/instrumente';
import { ATLAS } from './atlas';
import { phraseUmfang, phraseZuToenen } from './phrase';

describe('Instrumentenatlas', () => {
  it('hat zu jedem Orchesterinstrument eine Seite', () => {
    for (const i of INSTRUMENTE.filter((x) => x.familie !== 'saxophon')) expect(ATLAS.some((e) => e.instrument === i.id), i.id).toBe(true);
    expect(new Set(ATLAS.map((e) => e.id)).size).toBe(ATLAS.length);
  });

  it('alle Phrasen liegen im Umfang und lassen sich abspielen', () => {
    for (const e of ATLAS) {
      const i = e.instrument ? instrument(e.instrument) : undefined;
      const phrasen = [e.phrase, ...e.register.map((r) => r.phrase), ...e.techniken.map((t) => t.phrase)].filter((p): p is string => !!p);
      for (const p of phrasen) {
        expect(phraseZuToenen(p).length, `${e.id}: ${p}`).toBeGreaterThan(0);
        if (!i) continue;
        const [lo, hi] = phraseUmfang(p);
        expect(lo, `${e.id}: ${p}`).toBeGreaterThanOrEqual(i.umfang[0]);
        expect(hi, `${e.id}: ${p}`).toBeLessThanOrEqual(i.umfang[1]);
      }
      for (const r of e.register) if (i) expect(r.von >= i.umfang[0] && r.bis <= i.umfang[1] && r.von <= r.bis, `${e.id}: ${r.name}`).toBe(true);
      for (const t of e.techniken) if (t.klang) expect(KLANG_SAMPLES[t.klang], `${e.id}: ${t.klang}`).toBeDefined();
      for (const s of [e.schlag, ...e.techniken.map((t) => t.schlag)]) if (s) expect(SCHLAGWERK_KLAENGE).toContain(s);
      expect(e.instrument || (e.name && e.schlag), e.id).toBeTruthy();
      expect(e.schreiben.length + e.techniken.length + e.hoertipps.length, e.id).toBeGreaterThanOrEqual(4);
    }
  });

  it('verweist nur auf vorhandene Lexikon-Einträge', () => {
    const ids = new Set(EINTRAEGE.map((x) => x.id));
    for (const e of ATLAS) if (e.lexikon) expect(ids.has(e.lexikon), `${e.id} → ${e.lexikon}`).toBe(true);
  });

  it('notiert die neuen Instrumente richtig', () => {
    const c5 = { step: 'C' as const, octave: 5 };
    expect(klingend(c5, instrument('piccolo')!)).toEqual({ step: 'C', octave: 6 });
    expect(klingend(c5, instrument('glockenspiel')!)).toEqual({ step: 'C', octave: 7 });
    expect(klingend(c5, instrument('englischhorn')!)).toEqual({ step: 'F', octave: 4 });
    expect(notiert({ step: 'B', octave: 1, alter: -1 }, instrument('bassklarinette')!)).toEqual({ step: 'C', octave: 3 });
    expect(notiert({ step: 'C', octave: 1 }, instrument('kontrafagott')!)).toEqual({ step: 'C', octave: 2 });
    expect(partiturRang('piccolo')).toBeLessThan(partiturRang('floete'));
    expect(partiturRang('pauken')).toBeLessThan(partiturRang('harfe'));
    expect(partiturRang('harfe')).toBeLessThan(partiturRang('violine'));
  });
});
