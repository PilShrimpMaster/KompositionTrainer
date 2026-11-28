import { parseAkkordsymbol, tonUeber, type AkkordSymbol } from '../jazz/akkordsymbol';
import { instrument, type Instrument } from '../model/instrumente';
import { germanNameWithOctave, toMidi } from '../model/pitch';
import type { Pitch } from '../model/types';

/**
 * Orchesterlabor: einen Akkord auf das Orchester verteilen und die Verteilung beurteilen
 * (Umfang, Abstände nach der Obertonreihe, Vollständigkeit, Verdopplungen, Gewicht).
 */

export interface LaborPlatz {
  instrument: string;
  /** Beschriftung in der Partitur, z. B. „Fl. 1“ */
  label: string;
}

export interface Besetzung {
  id: string;
  name: string;
  plaetze: LaborPlatz[];
}

const reihe = (id: string, n: number, kurz: string, roemisch = false): LaborPlatz[] =>
  Array.from({ length: n }, (_, k) => ({ instrument: id, label: n > 1 ? `${kurz} ${roemisch ? ['I', 'II', 'III', 'IV'][k] : k + 1}` : kurz }));

export const BESETZUNGEN: Besetzung[] = [
  {
    id: 'klassisch',
    name: 'Klassisches Orchester (Mozart, Beethoven)',
    plaetze: [
      ...reihe('floete', 2, 'Fl.'),
      ...reihe('oboe', 2, 'Ob.'),
      ...reihe('klarinette', 2, 'Klar.'),
      ...reihe('fagott', 2, 'Fg.'),
      ...reihe('horn', 2, 'Hr.'),
      ...reihe('trompete', 2, 'Trp.'),
      { instrument: 'pauken', label: 'Pk.' },
      { instrument: 'violine', label: 'Vl. I' },
      { instrument: 'violine', label: 'Vl. II' },
      { instrument: 'viola', label: 'Va.' },
      { instrument: 'violoncello', label: 'Vc.' },
      { instrument: 'kontrabass', label: 'Kb.' },
    ],
  },
  {
    id: 'romantisch',
    name: 'Großes romantisches Orchester',
    plaetze: [
      { instrument: 'piccolo', label: 'Picc.' },
      ...reihe('floete', 2, 'Fl.'),
      ...reihe('oboe', 2, 'Ob.'),
      { instrument: 'englischhorn', label: 'Eh.' },
      ...reihe('klarinette', 2, 'Klar.'),
      { instrument: 'bassklarinette', label: 'Bkl.' },
      ...reihe('fagott', 2, 'Fg.'),
      { instrument: 'kontrafagott', label: 'Kfg.' },
      ...reihe('horn', 4, 'Hr.'),
      ...reihe('trompete', 3, 'Trp.'),
      ...reihe('posaune', 3, 'Pos.'),
      { instrument: 'tuba', label: 'Tb.' },
      { instrument: 'pauken', label: 'Pk.' },
      { instrument: 'harfe', label: 'Hf.' },
      { instrument: 'violine', label: 'Vl. I' },
      { instrument: 'violine', label: 'Vl. I div.' },
      { instrument: 'violine', label: 'Vl. II' },
      { instrument: 'violine', label: 'Vl. II div.' },
      { instrument: 'viola', label: 'Va.' },
      { instrument: 'viola', label: 'Va. div.' },
      { instrument: 'violoncello', label: 'Vc.' },
      { instrument: 'kontrabass', label: 'Kb.' },
    ],
  },
];

export const besetzung = (id: string) => BESETZUNGEN.find((b) => b.id === id) ?? BESETZUNGEN[1];

/** Alle Akkordtöne, die ein Instrument (klingend) spielen kann, von unten nach oben */
export function tonOptionen(instrumentId: string, akkord: AkkordSymbol): Pitch[] {
  const i = instrument(instrumentId)!;
  const toene: Pitch[] = [];
  for (let okt = 0; okt <= 8; okt++)
    for (const t of akkord.toene) {
      const p = tonUeber(akkord.grund, okt, t);
      const m = toMidi(p);
      if (m >= i.umfang[0] && m <= i.umfang[1]) toene.push(p);
    }
  return toene.sort((a, b) => toMidi(a) - toMidi(b));
}

export type Belegung = (Pitch | null)[];

export interface Hinweis {
  art: 'ok' | 'warnung' | 'info';
  text: string;
}

export interface Gewicht {
  stufe: number;
  name: string;
  wert: number;
}

export interface Analyse {
  hinweise: Hinweis[];
  gewichte: Gewicht[];
  /** Klingende Töne mit Instrument, von unten nach oben */
  toene: { midi: number; pitch: Pitch; label: string; instrument: Instrument }[];
}

const STUFEN_NAME: Record<number, string> = { 1: 'Grundton', 3: 'Terz', 5: 'Quinte', 7: 'Septime', 9: 'None', 11: 'Undezime', 13: 'Terzdezime', 2: 'Sekunde', 4: 'Quarte', 6: 'Sexte' };

/** Gewicht eines Instruments im Forte, grob nach Rimski-Korsakow: Blech > Horn > Holz; Streichergruppen zählen voll */
export function gewichtVon(i: Instrument): number {
  switch (i.id) {
    case 'trompete':
    case 'posaune':
    case 'tuba':
      return 4;
    case 'horn':
    case 'pauken':
      return 2;
    case 'violine':
    case 'viola':
    case 'violoncello':
    case 'kontrabass':
      return 2;
    case 'harfe':
    case 'glockenspiel':
    case 'celesta':
      return 0.5;
    default:
      return 1;
  }
}

/** Welche Stufe des Akkords ist ein Ton? */
function stufeVon(p: Pitch, akkord: AkkordSymbol): number | undefined {
  const pc = (((toMidi(p) - toMidi(tonUeber(akkord.grund, 4, { stufe: 1, halb: 0 }))) % 12) + 12) % 12;
  return akkord.toene.find((t) => t.halb % 12 === pc)?.stufe;
}

const n = (m: { pitch: Pitch }) => germanNameWithOctave(m.pitch);

export function analysiere(plaetze: LaborPlatz[], belegung: Belegung, akkord: AkkordSymbol): Analyse {
  const toene = plaetze
    .map((pl, k) => ({ pl, p: belegung[k] }))
    .filter((x): x is { pl: LaborPlatz; p: Pitch } => !!x.p)
    .map(({ pl, p }) => ({ midi: toMidi(p), pitch: p, label: pl.label, instrument: instrument(pl.instrument)! }))
    .sort((a, b) => a.midi - b.midi);
  const hinweise: Hinweis[] = [];
  const gewichte: Gewicht[] = akkord.toene.map((t) => ({ stufe: t.stufe, name: STUFEN_NAME[t.stufe] ?? `${t.stufe}`, wert: 0 }));
  if (toene.length === 0) return { hinweise: [{ art: 'info', text: 'Wähle für einige Instrumente einen Akkordton.' }], gewichte, toene };

  // 1. Umfang und Lage
  for (const t of toene) {
    const i = t.instrument;
    if (t.midi < i.umfang[0] || t.midi > i.umfang[1]) hinweise.push({ art: 'warnung', text: `${t.label}: ${n(t)} liegt außerhalb des Umfangs.` });
    else if (t.midi < i.lage[0] || t.midi > i.lage[1]) hinweise.push({ art: 'info', text: `${t.label}: ${n(t)} ist Randlage (${t.midi < i.lage[0] ? 'sehr tief, schwach oder rau' : 'sehr hoch, anstrengend und hervorstechend'}).` });
  }

  // 2. Abstände nach der Obertonreihe: unten weit, oben eng
  const verschieden = toene.filter((t, k) => k === 0 || t.midi !== toene[k - 1].midi);
  let mulm = false;
  let loch = false;
  for (let k = 1; k < verschieden.length; k++) {
    const a = verschieden[k - 1];
    const b = verschieden[k];
    const iv = b.midi - a.midi;
    if (!mulm && ((a.midi < 48 && iv <= 4) || (a.midi < 40 && iv < 7))) {
      mulm = true;
      hinweise.push({ art: 'warnung', text: `In der Tiefe zu eng: ${n(a)} und ${n(b)} liegen nur ${iv} Halbtöne auseinander. Unter dem kleinen c klingen Terzen dumpf und verschwommen; dort lieber Oktaven und Quinten (wie in der Obertonreihe).` });
    }
    if (!loch && iv > 12 && a.midi >= 48 && b.midi <= 88) {
      loch = true;
      hinweise.push({ art: 'warnung', text: `Loch in der Mitte: Zwischen ${n(a)} und ${n(b)} fehlt mehr als eine Oktave. Der Klang fällt in zwei Teile; fülle die Mitte (Bratschen, Klarinetten, Hörner).` });
    }
  }
  if (!mulm && verschieden.length >= 3) hinweise.push({ art: 'ok', text: 'Die Abstände folgen der Obertonreihe: unten weit, oben enger.' });

  // 3. Vollständigkeit und Bass
  const stufen = toene.map((t) => stufeVon(t.pitch, akkord));
  const hat = (s: number) => stufen.includes(s);
  if (!hat(3) && akkord.toene.some((t) => t.stufe === 3)) hinweise.push({ art: 'warnung', text: 'Die Terz fehlt: Der Akkord klingt leer und ist weder Dur noch Moll.' });
  if (!hat(1)) hinweise.push({ art: 'info', text: 'Der Grundton fehlt; das Ohr ergänzt ihn nur, wenn der Zusammenhang klar ist.' });
  if (akkord.septime && !hat(7)) hinweise.push({ art: 'warnung', text: 'Die Septime fehlt: ohne sie ist es kein Septakkord.' });
  if (!hat(5) && akkord.toene.some((t) => t.stufe === 5) && toene.length > 2) hinweise.push({ art: 'info', text: 'Die Quinte fehlt; das ist erlaubt, sie ist der schwächste Akkordton.' });
  const bass = stufeVon(toene[0].pitch, akkord);
  if (bass === 3) hinweise.push({ art: 'info', text: `Im Bass liegt die Terz (${n(toene[0])}): ein Sextakkord, leichter und weniger fest als die Grundstellung.` });
  else if (bass === 5) hinweise.push({ art: 'warnung', text: `Im Bass liegt die Quinte (${n(toene[0])}): ein Quartsextakkord wirkt unruhig und wird meist nur als Vorhalt verwendet.` });
  else if (bass === 7) hinweise.push({ art: 'info', text: 'Im Bass liegt die Septime: die dritte Umkehrung, sie will abwärts aufgelöst werden.' });
  if (akkord.septime && stufen.filter((s) => s === 7).length > 1) {
    const lagen = new Set(toene.filter((t) => stufeVon(t.pitch, akkord) === 7).map((t) => t.midi));
    if (lagen.size > 1) hinweise.push({ art: 'warnung', text: 'Die Septime ist in verschiedenen Oktaven verdoppelt; sie strebt nach unten und klingt verdoppelt hart. Verdopple sie höchstens im Einklang.' });
  }

  // 4. Gewicht je Akkordton
  for (const t of toene) {
    const s = stufeVon(t.pitch, akkord);
    const g = gewichte.find((x) => x.stufe === s);
    if (g) g.wert += gewichtVon(t.instrument);
  }
  const max = Math.max(...gewichte.map((g) => g.wert));
  const schwach = gewichte.filter((g) => g.wert > 0 && g.wert < max / 4);
  if (schwach.length && toene.length >= 6) hinweise.push({ art: 'info', text: `Schwach besetzt: ${schwach.map((g) => g.name).join(', ')}. Im Forte geht ${schwach.length > 1 ? 'das' : 'dieser Ton'} neben dem Blech leicht unter.` });

  // 5. Oberstimme und Farben
  const oben = toene[toene.length - 1];
  const obenAlle = toene.filter((t) => t.midi === oben.midi).map((t) => t.label);
  hinweise.push({ art: 'info', text: `Oben liegt ${n(oben)} (${obenAlle.join(', ')}): Den höchsten Ton hört man als Melodieton.` });
  const familien = new Set(toene.map((t) => (t.instrument.familie === 'blech' && t.instrument.id === 'horn' ? 'horn' : t.instrument.familie)));
  if (familien.size === 1) hinweise.push({ art: 'info', text: 'Nur eine Instrumentenfamilie: ein reiner, homogener Klang.' });
  const einklang = verschieden.filter((v) => {
    const fam = new Set(toene.filter((t) => t.midi === v.midi).map((t) => t.instrument.familie));
    return fam.size > 1;
  });
  if (einklang.length) hinweise.push({ art: 'info', text: `Mischklang im Einklang auf ${einklang.map(n).join(', ')}: verschiedene Familien spielen denselben Ton und verschmelzen zu einer neuen Farbe.` });

  return { hinweise, gewichte, toene };
}

export interface LaborVorlage {
  id: string;
  name: string;
  text: string;
  besetzung: string;
  akkord: string;
  /** Platz-Beschriftung → klingender Ton */
  toene: Record<string, string>;
}

export const LABOR_VORLAGEN: LaborVorlage[] = [
  {
    id: 'ueberlagerung',
    name: 'Holz: Überlagerung',
    text: 'Jedes Paar bekommt seine eigene Lage: Flöten oben, Oboen darunter, dann Klarinetten und Fagotte. Die Farben bleiben getrennt hörbar, von hell nach dunkel.',
    besetzung: 'klassisch',
    akkord: 'C',
    toene: { 'Fl. 1': 'G5', 'Fl. 2': 'E5', 'Ob. 1': 'C5', 'Ob. 2': 'G4', 'Klar. 1': 'E4', 'Klar. 2': 'C4', 'Fg. 1': 'G3', 'Fg. 2': 'C3' },
  },
  {
    id: 'verschraenkung',
    name: 'Holz: Verschränkung',
    text: 'Die Paare wechseln sich ab: Flöte, Oboe, Flöte, Oboe. Die Farben greifen ineinander und verschmelzen zu einem einheitlichen Holzbläserklang.',
    besetzung: 'klassisch',
    akkord: 'C',
    toene: { 'Fl. 1': 'G5', 'Ob. 1': 'E5', 'Fl. 2': 'C5', 'Ob. 2': 'G4', 'Klar. 1': 'E4', 'Fg. 1': 'C4', 'Klar. 2': 'G3', 'Fg. 2': 'C3' },
  },
  {
    id: 'einschachtelung',
    name: 'Holz: Einschachtelung',
    text: 'Die Oboen liegen zwischen den Flöten, eingeschlossen von ihnen. Der Kern klingt nach Oboe, die Ränder nach Flöte.',
    besetzung: 'klassisch',
    akkord: 'C',
    toene: { 'Fl. 1': 'C6', 'Ob. 1': 'G5', 'Ob. 2': 'E5', 'Fl. 2': 'C5', 'Klar. 1': 'G4', 'Klar. 2': 'E4', 'Fg. 1': 'C4', 'Fg. 2': 'C3' },
  },
  {
    id: 'blechchoral',
    name: 'Blechbläserchoral',
    text: 'Trompeten oben, vier Hörner in der Mitte, Posaunen und Tuba unten. Im Bass nur Oktave und Quinte, darüber dichter: ein feierlicher, voller Blechklang.',
    besetzung: 'romantisch',
    akkord: 'C',
    toene: { 'Trp. 1': 'E5', 'Trp. 2': 'C5', 'Hr. 1': 'G4', 'Hr. 2': 'E4', 'Hr. 3': 'C4', 'Hr. 4': 'G3', 'Pos. 1': 'E3', 'Pos. 2': 'C3', 'Pos. 3': 'G2', 'Tb.': 'C2' },
  },
  {
    id: 'streicher-pp',
    name: 'Streicher geteilt (divisi)',
    text: 'Sechs Streicherstimmen durch Teilung der Violinen und Bratschen, darunter Violoncelli und Kontrabässe in Oktaven: ein weicher, dichter Klangteppich für ruhige Stellen.',
    besetzung: 'romantisch',
    akkord: 'Cmaj7',
    toene: { 'Vl. I': 'B5', 'Vl. I div.': 'G5', 'Vl. II': 'E5', 'Vl. II div.': 'C5', 'Va.': 'G4', 'Va. div.': 'C4', 'Vc.': 'C3', 'Kb.': 'C2' },
  },
  {
    id: 'hoerner-kitt',
    name: 'Hörner als Kitt',
    text: 'Ein Streichersatz, in dessen Mitte zwei Hörner Akkordtöne halten. Sie binden den Klang zusammen, ohne aufzufallen.',
    besetzung: 'klassisch',
    akkord: 'F',
    toene: { 'Vl. I': 'A5', 'Vl. II': 'F5', 'Va.': 'C5', 'Hr. 1': 'A4', 'Hr. 2': 'F4', 'Vc.': 'F3', 'Kb.': 'F2' },
  },
  {
    id: 'tutti',
    name: 'Tutti-Schlussakkord',
    text: 'Das ganze Orchester auf C-Dur, wie am Ende einer romantischen Sinfonie: Grundton und Quinte im Bass verdoppelt, die Terz oben in Holz und Violinen, Blech in der Mitte, Pauke auf dem Grundton.',
    besetzung: 'romantisch',
    akkord: 'C',
    toene: {
      'Picc.': 'C7', 'Fl. 1': 'G6', 'Fl. 2': 'E6', 'Ob. 1': 'C6', 'Ob. 2': 'G5', 'Eh.': 'G4', 'Klar. 1': 'E5', 'Klar. 2': 'C5', 'Bkl.': 'C3', 'Fg. 1': 'G3', 'Fg. 2': 'C3', 'Kfg.': 'C2',
      'Hr. 1': 'G4', 'Hr. 2': 'E4', 'Hr. 3': 'C4', 'Hr. 4': 'G3', 'Trp. 1': 'C5', 'Trp. 2': 'G4', 'Trp. 3': 'E4', 'Pos. 1': 'C4', 'Pos. 2': 'G3', 'Pos. 3': 'C3', 'Tb.': 'C2',
      'Pk.': 'C3', 'Vl. I': 'C6', 'Vl. I div.': 'E5', 'Vl. II': 'G5', 'Vl. II div.': 'C5', 'Va.': 'G4', 'Va. div.': 'E4', 'Vc.': 'C3', 'Kb.': 'C2',
    },
  },
  {
    id: 'mulm',
    name: 'Fehlersuche: Mulm in der Tiefe',
    text: 'So nicht: Die Fagotte und Celli spielen enge Terzen ganz unten, oben ist der Akkord dünn. Hör dir an, wie dumpf das klingt, und lies die Hinweise.',
    besetzung: 'klassisch',
    akkord: 'C',
    toene: { 'Fl. 1': 'C6', 'Fg. 1': 'G2', 'Fg. 2': 'E2', 'Vc.': 'C2', 'Kb.': 'C2', 'Va.': 'G3' },
  },
];

export function vorlageBelegung(v: LaborVorlage): { besetzung: Besetzung; akkord: AkkordSymbol; belegung: Belegung } {
  const b = besetzung(v.besetzung);
  const akkord = parseAkkordsymbol(v.akkord)!;
  const belegung = b.plaetze.map((pl) => {
    const t = v.toene[pl.label];
    if (!t) return null;
    return tonOptionen(pl.instrument, akkord).find((p) => `${p.step}${p.alter === 1 ? '#' : p.alter === -1 ? 'b' : ''}${p.octave}` === t) ?? null;
  });
  return { besetzung: b, akkord, belegung };
}

/** Speicherort des Orchesterlabors im Browser */
export const LABOR_SPEICHER = 'kt-orchesterlabor-v1';

/** Stellt das Labor auf eine Vorlage ein, bevor es geöffnet wird (z. B. aus einer Lektion) */
export function laborVorlageMerken(id: string) {
  const v = LABOR_VORLAGEN.find((x) => x.id === id);
  if (!v) return;
  const r = vorlageBelegung(v);
  try {
    localStorage.setItem(LABOR_SPEICHER, JSON.stringify({ besetzung: r.besetzung.id, akkord: v.akkord, toene: r.belegung.map((p) => (p ? toMidi(p) : null)), vorlage: v.id }));
  } catch {
    /* ignorieren */
  }
}
