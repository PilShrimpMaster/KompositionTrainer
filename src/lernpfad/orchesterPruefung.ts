import { quarterLength } from '../model/duration';
import { instrument } from '../model/instrumente';
import { germanName, germanNameWithOctave, spellMidi, toMidi } from '../model/pitch';
import type { NoteEvent, Score } from '../model/types';
import { klaenge } from '../satz/klaenge';
import type { Pruefpunkt } from './pruefung';

/** Kriterien für Orchestersätze (Stufe 9): Liegestimmen, Verdopplungen, Einsätze, Mulm, Lagen */


/** Töne mit Haltebögen zu einem Ton zusammengefasst: [MIDI oder null, Länge in Vierteln] */
function toene(events: NoteEvent[]): { midi: number | null; laenge: number }[] {
  const out: { midi: number | null; laenge: number }[] = [];
  let gebunden = false;
  for (const e of events) {
    const l = quarterLength(e.duration);
    const m = e.pitch ? toMidi(e.pitch) : null;
    const letzter = out[out.length - 1];
    if (gebunden && letzter && letzter.midi === m) letzter.laenge += l;
    else if (m === null && letzter && letzter.midi === null) letzter.laenge += l;
    else out.push({ midi: m, laenge: l });
    gebunden = !!(e.pitch && e.tie);
  }
  return out;
}

/** Takte als Bereich: „3“ oder „2-4“ (ab 1) */
function bereich(arg: string | undefined): [number, number] {
  const [a, b] = (arg ?? '1').split('-').map(Number);
  return [a, b || a];
}

const taktText = ([a, b]: [number, number]) => (a === b ? `Takt ${a}` : `Takt ${a} bis ${b}`);

export function orchesterKriterium(name: string, args: string[], stimmen: NoteEvent[][], score: Score): Pruefpunkt {
  const nr = Number(args[0]) - 1;
  const v = score.voices[nr];
  const wer = v?.name ?? `Stimme ${nr + 1}`;
  const t = stimmen[nr] ? toene(stimmen[nr]) : [];
  const klingend = t.filter((x) => x.midi !== null);
  switch (name) {
    case 'liegeton': {
      const kurz = klingend.filter((x, k) => x.laenge < 2 - 1e-9 && k < klingend.length - 1);
      return {
        text: `${wer} hält lange Töne (Liegestimme, nichts kürzer als eine Halbe)`,
        ok: klingend.length > 0 && kurz.length === 0,
        hinweis: klingend.length ? `${kurz.length} Ton/Töne sind kürzer. Binde gleiche Töne über die Taktgrenze oder nimm Halbe und Ganze.` : `${wer} ist noch leer.`,
      };
    }
    case 'bewegt': {
      const soll = Number(args[1] ?? 8);
      return {
        text: `${wer} bewegt sich (mindestens ${soll} Töne)`,
        ok: klingend.length >= soll,
        hinweis: `Bisher ${klingend.length} Töne. Eine Begleitfigur in Achteln oder eine Gegenlinie bringt Bewegung.`,
      };
    }
    case 'verdopplung': {
      const nb = Number(args[1]) - 1;
      const w = score.voices[nb]?.name ?? `Stimme ${nb + 1}`;
      const u = stimmen[nb] ? toene(stimmen[nb]) : [];
      const oktave = args[2] === 'oktave';
      const pc = (m: number) => ((m % 12) + 12) % 12;
      let ok = klingend.length > 1 && t.length === u.length;
      let ersteAbweichung = -1;
      if (ok)
        for (let k = 0; k < t.length; k++) {
          const [a, b] = [t[k], u[k]];
          const gleich = Math.abs(a.laenge - b.laenge) < 1e-9 && (a.midi === null ? b.midi === null : b.midi !== null && pc(a.midi) === pc(b.midi) && (!oktave || a.midi !== b.midi));
          if (!gleich) {
            ok = false;
            ersteAbweichung = k;
            break;
          }
        }
      return {
        text: `${w} verdoppelt ${wer}${oktave ? ' in Oktaven' : ' (im Einklang oder in Oktaven)'}: dieselbe Linie im selben Rhythmus`,
        ok,
        hinweis:
          ersteAbweichung >= 0
            ? `Ab dem ${ersteAbweichung + 1}. Ton weichen die Stimmen ab.`
            : `Beide Stimmen brauchen dieselben Töne (${oktave ? 'eine oder mehrere Oktaven versetzt' : 'gleich oder oktavversetzt'}) und dieselben Notenwerte.`,
      };
    }
    case 'pausiert':
    case 'spielt': {
      const [a, b] = bereich(args[1]);
      const takte = v?.measures.slice(a - 1, b) ?? [];
      const klingt = takte.some((m) => m.notes.some((n) => n.pitch));
      const pausiert = name === 'pausiert';
      return {
        text: pausiert ? `${wer} pausiert in ${taktText([a, b])}` : `${wer} spielt in ${taktText([a, b])}`,
        ok: takte.length === b - a + 1 && (pausiert ? !klingt : takte.every((m) => m.notes.some((n) => n.pitch))),
        hinweis: pausiert ? 'Gib der Stimme dort Pausen: Gerade das Weglassen macht den Einsatz der anderen wirksam.' : `${wer} braucht in jedem dieser Takte mindestens einen Ton.`,
      };
    }
    case 'einsatz': {
      const soll = Number(args[1]);
      const erster = v?.measures.findIndex((m) => m.notes.some((n) => n.pitch)) ?? -1;
      return {
        text: `${wer} setzt in Takt ${soll} ein`,
        ok: erster === soll - 1,
        hinweis: erster < 0 ? `${wer} ist noch leer.` : `${wer} beginnt in Takt ${erster + 1}. Davor stehen Pausen.`,
      };
    }
    case 'kein-mulm': {
      let stelle: { takt: number; a: number; b: number } | null = null;
      for (const k of klaenge(score)) {
        const m = [...new Set(k.toene.filter((p) => p).map((p) => toMidi(p!)))].sort((x, y) => x - y);
        for (let i = 0; i + 1 < m.length && !stelle; i++) {
          const iv = m[i + 1] - m[i];
          if ((m[i] < 48 && iv <= 4) || (m[i] < 40 && iv < 7)) stelle = { takt: k.takt + 1, a: m[i], b: m[i + 1] };
        }
        if (stelle) break;
      }
      const n = (m: number) => germanNameWithOctave(spellMidi(m, score.key.fifths));
      return {
        text: 'Kein Mulm: In der Tiefe liegen die Töne weit auseinander',
        ok: !stelle,
        hinweis: stelle ? `Takt ${stelle.takt}: ${n(stelle.a)} und ${n(stelle.b)} liegen zu eng. Unter dem kleinen c klingen Terzen dumpf; dort Oktaven und Quinten nehmen.` : undefined,
      };
    }
    case 'gute-lagen': {
      const soll = Number(args[0] ?? 80);
      let alle = 0;
      let gut = 0;
      score.voices.forEach((st) => {
        const i = instrument(st.instrument);
        if (!i) return;
        for (const m of st.measures)
          for (const n of m.notes) {
            if (!n.pitch) continue;
            alle++;
            const x = toMidi(n.pitch);
            if (x >= i.lage[0] && x <= i.lage[1]) gut++;
          }
      });
      const anteil = alle ? Math.round((gut / alle) * 100) : 0;
      return {
        text: `Die Instrumente spielen überwiegend in ihrer guten Lage (mindestens ${soll} %)`,
        ok: alle > 0 && anteil >= soll,
        hinweis: `${anteil} % der Töne liegen in der guten Lage. Im Atlas siehst du die Lage jedes Instruments.`,
      };
    }
    case 'nur-toene': {
      const erlaubt = args.slice(1).map((x) => x.toLowerCase());
      const fremd = [...new Set((stimmen[nr] ?? []).filter((e) => e.pitch).map((e) => germanName(e.pitch!)).filter((x) => !erlaubt.includes(x.toLowerCase())))];
      return {
        text: `${wer} spielt nur die Töne ${erlaubt.join(' und ').replace(/ und (?=.* und )/g, ', ')}`,
        ok: klingend.length > 0 && fremd.length === 0,
        hinweis: klingend.length ? (fremd.length ? `Nicht vorgesehen: ${fremd.join(', ')}.` : undefined) : `${wer} ist noch leer.`,
      };
    }
    case 'oben': {
      let stelle = -1;
      for (const k of klaenge(score)) {
        const p = k.toene[nr];
        if (!p) continue;
        const hoechster = Math.max(...k.toene.filter((x) => x).map((x) => toMidi(x!)));
        if (toMidi(p) < hoechster) {
          stelle = k.takt + 1;
          break;
        }
      }
      return {
        text: `${wer} liegt oben: Die Melodie ist immer die höchste Stimme`,
        ok: klingend.length > 0 && stelle < 0,
        hinweis: stelle > 0 ? `Takt ${stelle}: Eine andere Stimme liegt höher und verdeckt die Melodie.` : undefined,
      };
    }
  }
  return { text: name, ok: false };
}
