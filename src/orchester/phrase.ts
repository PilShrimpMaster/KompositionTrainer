import type { KlangTon } from '../audio/player';
import { parseNotenfolge } from '../lernpfad/kompakt';
import { quarterLength } from '../model/duration';
import { toMidi, toToneName } from '../model/pitch';

/** Kurzschrift-Phrase („C4:8 E4 G4:2“, klingend) → Töne für die Wiedergabe mit einem Instrumentenklang */
export function phraseZuToenen(phrase: string, klang?: string, start = 0): KlangTon[] {
  let t = start;
  const toene: KlangTon[] = [];
  for (const e of parseNotenfolge(phrase)) {
    const d = quarterLength(e.duration);
    if (e.pitch) toene.push({ note: toToneName(e.pitch), start: t, dauer: d, klang });
    t += d;
  }
  return toene;
}

/** Tiefster und höchster Ton einer Phrase (MIDI) */
export function phraseUmfang(phrase: string): [number, number] {
  const m = parseNotenfolge(phrase)
    .filter((e) => e.pitch)
    .map((e) => toMidi(e.pitch!));
  return [Math.min(...m), Math.max(...m)];
}
