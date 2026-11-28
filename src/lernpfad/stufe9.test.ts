import { describe, expect, it } from 'vitest';
import { emptyDoc } from '../editor/state';
import { ensembleDoc, rebarSatz } from '../editor/satzdoc';
import { erzeugeAufgabe } from '../uebungen/aufgaben';
import { pruefeSatz } from '../satz/regeln';
import { MODULE } from './module';
import { parseNotenfolge } from './kompakt';
import { alleAufgaben, LEKTIONEN, lektionFuer } from './lektionen';
import { pruefe } from './pruefung';

/** Kammerorchester-Fassung des Klavierentwurfs (Fl, Ob, Kl, Fg, Hr, Vl, Va, Vc) */
const KAMMER = [
  'E6:2 G6:4 E6:4 | D6:4. E6:16 F6:16 E6:2 | A6:4 G6 F6 D6 | C6:1',
  'E5:2 G5:4 E5:4 | D5:4. E5:16 F5:16 E5:2 | A5:4 G5 F5 D5 | C5:1',
  'G4:1 | G4:1 | A4:2 B4:2 | G4:1',
  'C3:2 C3:2 | B2:2 C3:2 | F2:2 G2:2 | C3:1',
  'G4:1 | G4:1 | F4:1 | E4:1',
  'E5:2 G5:4 E5:4 | D5:4. E5:16 F5:16 E5:2 | A5:4 G5 F5 D5 | C5:1',
  'C4:8 E4 G4 E4 C4 E4 G4 E4 | B3:8 D4 G4 D4 C4 E4 G4 E4 | F3:8 A3 C4 A3 G3 B3 D4 B3 | C4:8 E4 G4 E4 C4:2',
  'C3:2 C3:2 | B2:2 C3:2 | F2:2 G2:2 | C3:1',
];

/** Musterlösungen: Stimmen in Partiturordnung von oben nach unten, getrennt durch „||“ */
const LOESUNGEN: Record<string, string> = {
  'Die Melodie in Oktaven': [
    'B4:4 C5 D5 G5 | F#5:4 E5 D5 C5 | B4:4 E5 D5 A4 | G4:1',
    'B3:4 C4 D4 G4 | F#4:4 E4 D4 C4 | B3:4 E4 D4 A3 | G3:1',
    'G3:1 | A3:1 | G3:2 A3:2 | D3:1',
    'G2:2 B2:2 | D3:1 | E3:2 F#3:2 | G2:1',
    'G1:2 B1:2 | D2:1 | E2:2 F#2:2 | G1:1',
  ].join(' || '),
  'Ein Streicherteppich': [
    'E5:4 A5 G5 E5 | F5:2. D5:4 | B4:4 D5 E5 G#5 | A5:1',
    'C5:1 | A4:1 | B4:1 | C5:1',
    'E4:1 | D4:1 | G#4:1 | E4:1',
    'A2:4 E3 A2 C3 | D3:4 A2 D3 F3 | E3:4 B2 E3 B2 | A2:4 E3 A2:2',
    'A1:4 E2 A1 C2 | D2:4 A1 D2 F2 | E2:4 B1 E2 B1 | A1:4 E2 A1:2',
  ].join(' || '),
  'Ein Englischhorn-Solo über Streichern': [
    'A4:2 D5:4 C5 | Bb4:2. A4:4 | G4:4 E4 C#4 E4 | D4:1',
    'A4:1 | Bb4:1 | A4:1 | A4:1',
    'F4:1 | G4:1 | G4:1 | F4:1',
    'D4:1 | D4:1 | E4:2 G4:2 | D4:1',
    'D3:1 | D3:1 | A2:1 | D3:1',
    'D2:1 | D2:1 | A1:1 | D2:1',
  ].join(' || '),
  'Hörner als Kitt': [
    'A4:1 | F4:1 | G4:1 | A4:1',
    'F4:1 | D4:1 | E4:1 | F4:1',
    'A5:2. G5:4 | F5:4 D5 Bb5:2 | G5:4 E5 C5 Bb5 | A5:1',
    'C5:1 | F4:2 D5:2 | Bb4:1 | C5:1',
    'C4:8 C4 C4 C4 C4 C4 C4 C4 | D4:8 D4 D4 D4 D4 D4 D4 D4 | C4:8 C4 C4 C4 C4 C4 C4 C4 | C4:1',
    'F2:2 A2:2 | Bb2:2 F2:2 | C3:2 C2:2 | F2:1',
  ].join(' || '),
  'Pauken zur Fanfare': [
    'A4:4. A4:8 D5:4 F#5:4 | G5:2 E5:2 | F#5:1',
    'F#4:4. F#4:8 A4:4 D5:4 | D5:2 C#5:2 | D5:1',
    'D4:4. D4:8 F#4:4 A4:4 | B4:2 A4:2 | A4:1',
    'D3:4. D3:8 D3:4 D3:4 | G3:2 A3:2 | D3:1',
    'D3:4. D3:8 D3:4 A2:4 | D3:2 A2:2 | D3:1',
  ].join(' || '),
  'Harfenarpeggien unter einer Flötenmelodie': [
    'D5:2 B4:4 G4 | C5:2 E5:2 | D5:4 C5 B4 A4 | G4:1',
    'G2:8 D3 G3 B3 D4 B3 D3 B2 | C3:8 G3 C4 E4 A2 E3 A3 C4 | B2:8 D3 G3 D3 D3 F#3 A3 C4 | G2:8 D3 G3 B3 G3:2',
  ].join(' || '),
  'Ein Bläserchoral ohne Mulm': [
    'E5:1 | F5:1 | D5:1 | E5:1',
    'C5:1 | C5:1 | B4:1 | C5:1',
    'G4:1 | A4:1 | G4:1 | G4:1',
    'C3:1 | F2:1 | G2:1 | C3:1',
    'G4:1 | A4:1 | G4:1 | G4:1',
    'C4:1 | C4:1 | B3:1 | C4:1',
  ].join(' || '),
  'Frage und Antwort': [
    'G5:4 E5 F5 D5 | E5:2 C5:2 | r:1 | r:1 | F5:2 D5:2 | E5:1',
    'E5:4 C5 D5 B4 | C5:2 G4:2 | r:1 | r:1 | C5:2 B4:2 | C5:1',
    'C5:4 G4 A4 G4 | G4:2 E4:2 | r:1 | r:1 | A4:2 G4:2 | G4:1',
    'r:1 | r:1 | E5:4 C5 D5 B4 | C5:1 | F5:2 D5:2 | E5:1',
    'r:1 | r:1 | C5:4 G4 A4 G4 | G4:1 | C5:2 B4:2 | C5:1',
    'r:1 | r:1 | G4:4 E4 F4 D4 | E4:1 | A4:2 G4:2 | G4:1',
    'r:1 | r:1 | C3:4 C3 F3 G3 | C3:1 | D3:2 G2:2 | C3:1',
  ].join(' || '),
  'Crescendo durch Hinzufügen': [
    'r:1 | r:1 | r:1 | A5:1',
    'r:1 | r:1 | E5:4 D5 B4 G#4 | A4:1',
    'r:1 | r:1 | r:1 | E4:1',
    'r:1 | r:1 | E5:4 D5 B4 G#4 | A4:1',
    'r:1 | A3:8 C4 A3 C4 A3 C4 A3 C4 | B3:8 G#3 B3 G#3 B3 G#3 B3 G#3 | C4:8 E4 A3 E4 C4:2',
    'A2:4 E3 A2 E3 | F2:4 C3 F2 C3 | E2:4 B2 E2 B2 | A2:1',
    'A1:4 E2 A1 E2 | F1:4 C2 F1 C2 | E1:4 B1 E1 B1 | A1:1',
  ].join(' || '),
  'Vom Klavier zum Kammerorchester': KAMMER.join(' || '),
  'Ein klassisches Tutti mit Naturhörnern': [
    'C5:4 E5 G5 E5 | F5:4 D5 B4 G4 | C5:4 E5 D5 B4 | C5:1',
    'G4:8 G4 G4 G4 E4 E4 E4 E4 | A4:8 A4 A4 A4 G4 G4 G4 G4 | G4:8 G4 G4 G4 F4 F4 F4 F4 | E4:1',
    'G4:1 | r:2 G4:2 | G4:1 | G4:1',
    'C4:1 | r:2 D4:2 | E4:1 | C4:1',
    'C5:4 E5 G5 E5 | F5:4 D5 B4 G4 | C5:4 E5 D5 B4 | C5:1',
    'G4:8 G4 G4 G4 E4 E4 E4 E4 | A4:8 A4 A4 A4 G4 G4 G4 G4 | G4:8 G4 G4 G4 F4 F4 F4 F4 | E4:1',
    'C4:2 C4:2 | F4:2 D4:2 | C4:2 D4:2 | C4:1',
    'C3:2 C3:2 | D3:2 G2:2 | E3:2 G2:2 | C3:1',
  ].join(' || '),
  'Mein Orchesterstück': KAMMER.map((s) => `${s} | ${s}`).join(' || '),
};

const stufe9 = LEKTIONEN.filter((l) => l.modul.startsWith('s9-'));
const bausteine = stufe9.flatMap((l) => l.schritte.flatMap((s) => s.bausteine.map((b) => ({ l, b }))));

describe('Stufe 9: Fürs Orchester komponieren', () => {
  it('hat zu jedem Modul eine Lektion mit Quiz und ein Abschlussprojekt', () => {
    for (const m of MODULE.filter((x) => x.stufe === 9)) {
      expect(lektionFuer(m.id), m.id).toBeDefined();
      expect(lektionFuer(m.id)!.quiz.length, m.id).toBeGreaterThanOrEqual(8);
    }
    expect(lektionFuer('s9-abschluss')).toBeDefined();
  });

  it('jede Lektion verweist auf den Atlas oder das Orchesterlabor', () => {
    for (const l of stufe9.filter((x) => x.modul !== 's9-abschluss')) expect(bausteine.some(({ l: x, b }) => x === l && b.art === 'orchester'), l.modul).toBe(true);
  });

  it('die Orchesterbeispiele sind ohne Satzfehler', () => {
    let n = 0;
    for (const { l, b } of bausteine) {
      if (b.art !== 'noten' || !b.score.voices.some((v) => v.instrument)) continue;
      n++;
      expect(pruefeSatz(b.score).filter((f) => f.art === 'fehler').map((f) => `T${f.takt}: ${f.text}`), `${l.modul}: ${b.score.title}`).toEqual([]);
    }
    expect(n).toBeGreaterThanOrEqual(8);
  });

  const aufgaben = alleAufgaben().filter((a) => stufe9.some((l) => a.id.startsWith(l.modul + '-')));
  it('jede Aufgabe hat eine Musterlösung', () => {
    expect(aufgaben.length).toBeGreaterThanOrEqual(10);
    for (const a of aufgaben) expect(LOESUNGEN[a.titel], a.titel).toBeDefined();
  });

  for (const a of aufgaben) {
    it(`Aufgabe „${a.titel}“ ist mit der Musterlösung lösbar`, () => {
      expect(a.ensemble).toBeDefined();
      const { instrumente, vorgabe } = a.ensemble!;
      const stimmen = LOESUNGEN[a.titel].split('||').map(parseNotenfolge);
      expect(stimmen.length).toBe(instrumente.length);
      vorgabe.forEach((v, k) => {
        if (v.length) expect(stimmen[k].map((e) => [e.pitch, e.duration]), `Stimme ${k + 1}`).toEqual(v.map((e) => [e.pitch, e.duration]));
      });
      const basis = { ...emptyDoc(), title: a.titel, key: a.tonart ?? { fifths: 0, mode: 'major' as const }, time: a.takt ?? { beats: 4, beatType: 4 } };
      const doc = ensembleDoc(basis, instrumente, stimmen);
      const ergebnis = pruefe(doc, a.pruefung);
      expect(ergebnis.filter((p) => !p.ok).map((p) => `${p.text}: ${p.hinweis}`)).toEqual([]);
      // Nur die Vorgabe reicht nicht
      expect(pruefe(ensembleDoc(basis, instrumente, vorgabe), a.pruefung).every((p) => p.ok)).toBe(false);
    });
  }
});

describe('Orchestersatz: Prüfregeln und Übungen', () => {
  const basis = emptyDoc();
  const satz = (inst: string[], stimmen: string[]) => rebarSatz(ensembleDoc(basis, inst, stimmen.map(parseNotenfolge))).score;
  const fehler = (inst: string[], stimmen: string[]) => pruefeSatz(satz(inst, stimmen)).filter((f) => f.art === 'fehler').map((f) => f.regel);

  it('Kreuzung verschiedener Instrumente im gemischten Satz ist erlaubt, gleicher Instrumente nicht', () => {
    expect(fehler(['floete', 'oboe', 'violoncello'], ['C5:1', 'E5:1', 'C3:1'])).not.toContain('kreuzung');
    expect(fehler(['violine', 'violine', 'violoncello'], ['C5:1', 'E5:1', 'C3:1'])).toContain('kreuzung');
    expect(fehler(['floete', 'violine', 'violine'], ['G5:1', 'C5:1', 'E5:1'])).toContain('kreuzung');
  });

  it('eine Verdopplung über drei Töne ist keine Parallele, zwei Töne schon', () => {
    expect(fehler(['floete', 'violine', 'violoncello'], ['C6:4 D6 E6 r', 'C5:4 D5 E5 G4', 'C3:1'])).not.toContain('parallelen');
    expect(fehler(['floete', 'violine', 'violoncello'], ['C6:2 D6:2 | E6:1', 'C5:2 D5:2 | G4:1', 'E3:2 G3:2 | C3:1'])).toContain('parallelen');
  });

  it('Pauken bilden keine Parallelen mit dem Bass', () => {
    expect(fehler(['posaune', 'pauken'], ['D3:2 A2:2', 'D3:2 A2:2 '])).not.toContain('parallelen');
  });

  it('die Orchesterkriterien erkennen Liegeton, Einsatz, Mulm und erlaubte Töne', () => {
    const k = { ...basis, key: { fifths: 0, mode: 'major' as const } };
    const doc = ensembleDoc(k, ['horn', 'violine', 'violoncello'], ['G4:1 | G4:1', 'r:1 | C5:4 D5 E5 C5', 'C3:2 E3:2 | C3:1'].map(parseNotenfolge));
    const ok = (kr: string) => pruefe(doc, [kr])[0].ok;
    expect(ok('liegeton 1')).toBe(true);
    expect(ok('liegeton 2')).toBe(false);
    expect(ok('einsatz 2 2')).toBe(true);
    expect(ok('pausiert 2 1')).toBe(true);
    expect(ok('nur-toene 1 g')).toBe(true);
    expect(ok('nur-toene 3 c')).toBe(false);
    expect(ok('kein-mulm')).toBe(true);
    const mulm = ensembleDoc(k, ['fagott', 'violoncello'], ['D3:1', 'B2:1'].map(parseNotenfolge));
    expect(pruefe(mulm, ['kein-mulm'])[0].ok).toBe(false);
  });

  it('die neuen Übungen liefern gültige Aufgaben', () => {
    for (const typ of ['spieltechnik-hoeren', 'partitur-ordnung'] as const)
      for (const stufe of [1, 2, 3] as const)
        for (let i = 0; i < 20; i++) {
          const a = erzeugeAufgabe(typ, stufe);
          expect(a.optionen, typ).toContain(a.loesung);
        }
  });
});
