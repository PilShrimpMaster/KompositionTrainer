import * as Tone from 'tone';
import type { Score } from '../model/types';
import { buildSchedule } from './schedule';
import { KLANG_SAMPLES, type SchlagwerkKlang } from './klangSamples';

/** Salamander Grand Piano, jede kleine Terz ein Sample; Tone.js transponiert dazwischen. */
const SAMPLE_NOTES = ['C', 'Ds', 'Fs', 'A'];
const SAMPLE_OCTAVES = [1, 2, 3, 4, 5, 6, 7];

function sampleUrls(): Record<string, string> {
  const urls: Record<string, string> = { C8: 'C8.mp3' };
  for (const o of SAMPLE_OCTAVES) {
    for (const n of SAMPLE_NOTES) urls[n.replace('s', '#') + o] = `${n}${o}.mp3`;
  }
  return urls;
}

let sampler: Tone.Sampler | null = null;
let loading: Promise<Tone.Sampler> | null = null;

/**
 * Startet den Audio-Kontext und lädt die Klaviersamples.
 * Muss aus einem Tipp oder Klick heraus aufgerufen werden, sonst bleibt
 * Safari auf dem iPad stumm.
 */
export async function initAudio(): Promise<Tone.Sampler> {
  await Tone.start();
  if (sampler) return sampler;
  if (!loading) {
    loading = new Promise((resolve, reject) => {
      const s = new Tone.Sampler({
        urls: sampleUrls(),
        baseUrl: `${import.meta.env.BASE_URL}samples/piano/`,
        release: 1.2,
        onload: () => {
          sampler = s;
          resolve(s);
        },
        onerror: (e) => {
          loading = null;
          reject(e);
        },
      }).toDestination();
    });
  }
  return loading;
}

const klaenge = new Map<string, Promise<Tone.Sampler>>();

/** Nachklang je Klang: gezupfte und geschlagene Instrumente klingen nach, wenn die Note endet */
const NACHKLANG: Record<string, number> = {
  harfe: 2.2,
  glockenspiel: 2.5,
  xylophon: 0.7,
  roehrenglocken: 3.5,
  pauken: 1.6,
  'violine-pizz': 0.7,
  'violoncello-pizz': 0.9,
};

/** Lädt die Samples eines Instruments beim ersten Gebrauch (Streicher, Holz, Blech) */
export function ladeKlang(klang: string | undefined): Promise<Tone.Sampler> {
  if (!klang || !KLANG_SAMPLES[klang]) return initAudio();
  let p = klaenge.get(klang);
  if (!p) {
    p = new Promise((resolve, reject) => {
      const urls: Record<string, string> = {};
      for (const n of KLANG_SAMPLES[klang]) urls[n] = `${n.replace('#', 's')}.mp3`;
      const s = new Tone.Sampler({
        urls,
        baseUrl: `${import.meta.env.BASE_URL}samples/instrumente/${klang}/`,
        release: NACHKLANG[klang] ?? 0.35,
        onload: () => resolve(s),
        onerror: (e) => {
          klaenge.delete(klang);
          reject(e);
        },
      }).toDestination();
    });
    klaenge.set(klang, p);
  }
  return p;
}

export interface PlaybackCallbacks {
  /** Wird genau zum Klangbeginn einer Note bzw. Pause aufgerufen. */
  onEvent: (id: string) => void;
  onEnd: () => void;
}

/** Spielt die Partitur ab und gibt eine Funktion zum Stoppen zurück. */
export async function play(score: Score, tempo: number, cb: PlaybackCallbacks): Promise<() => void> {
  const { events, total } = buildSchedule(score);
  await initAudio();
  const namen = [...new Set(events.map((e) => e.klang))];
  const geladen = await Promise.all(namen.map((k) => ladeKlang(k).catch(() => initAudio())));
  const instrumente = new Map(namen.map((k, i) => [k, geladen[i]]));
  const transport = Tone.getTransport();
  const draw = Tone.getDraw();
  transport.stop();
  transport.cancel();
  transport.position = 0;

  const secPerQuarter = 60 / tempo;

  for (const e of events) {
    transport.schedule((time) => {
      if (e.note && e.length > 0) {
        instrumente.get(e.klang)!.triggerAttackRelease(e.note, e.length * secPerQuarter * (e.klang ? 0.98 : 0.95), time, e.velocity ?? 0.7);
      }
      draw.schedule(() => cb.onEvent(e.id), time);
    }, e.start * secPerQuarter);
  }

  let stopped = false;
  const stop = () => {
    if (stopped) return;
    stopped = true;
    transport.stop();
    transport.cancel();
    instrumente.forEach((s) => s.releaseAll());
    cb.onEnd();
  };

  transport.schedule((time) => draw.schedule(stop, time), total * secPerQuarter + 0.3);
  // Kleiner Vorlauf, damit der erste Ton nicht abgeschnitten wird
  transport.start('+0.1');
  return stop;
}

/** Einzelnen Ton sofort anspielen, z. B. beim Setzen einer Note */
export async function playNote(note: string, seconds = 0.6, velocity = 0.7, klang?: string): Promise<void> {
  await initAudio();
  const s = await ladeKlang(klang).catch(() => initAudio());
  s.triggerAttackRelease(note, seconds, undefined, velocity);
}

/** Klavier bereits geladen? Dann klingt die erste Note ohne Verzögerung. */
export function audioReady(): boolean {
  return sampler !== null;
}

/** Mehrere Töne gleichzeitig (Akkord oder harmonisches Intervall) */
export async function playChord(notes: string[], seconds = 1.5): Promise<void> {
  const piano = await initAudio();
  piano.triggerAttackRelease(notes, seconds, undefined, 0.7);
}

/** Töne nacheinander, z. B. ein melodisches Intervall oder ein Diktat */
export async function playSequence(notes: string[], secondsEach = 0.7, klang?: string): Promise<void> {
  await initAudio();
  const piano = await ladeKlang(klang).catch(() => initAudio());
  const now = Tone.now() + 0.05;
  notes.forEach((n, i) => piano.triggerAttackRelease(n, secondsEach * 0.95, now + i * secondsEach, 0.7));
}

export interface KlangTon {
  /** Tonname wie „C4“ oder „F#5“ (klingend) */
  note: string;
  /** Beginn und Dauer in Vierteln */
  start: number;
  dauer: number;
  klang?: string;
  velocity?: number;
}

/**
 * Spielt Töne verschiedener Instrumente gleichzeitig oder nacheinander, z. B. einen
 * instrumentierten Akkord oder eine kurze Phrase im Instrumentenatlas. Gibt die Dauer in Sekunden zurück.
 */
export async function spieleKlaenge(toene: KlangTon[], tempo = 90): Promise<number> {
  await initAudio();
  const namen = [...new Set(toene.map((t) => t.klang))];
  const sampler = new Map<string | undefined, Tone.Sampler>();
  await Promise.all(namen.map(async (k) => sampler.set(k, await ladeKlang(k).catch(() => initAudio()))));
  const sek = 60 / tempo;
  const jetzt = Tone.now() + 0.08;
  let ende = 0;
  for (const t of toene) {
    sampler.get(t.klang)!.triggerAttackRelease(t.note, t.dauer * sek * 0.97, jetzt + t.start * sek, t.velocity ?? 0.7);
    ende = Math.max(ende, (t.start + t.dauer) * sek);
  }
  return ende;
}

/** Alle laufenden Instrumentenklänge sofort beenden */
export function stoppeKlaenge() {
  for (const p of klaenge.values()) p.then((s) => s.releaseAll()).catch(() => {});
  sampler?.releaseAll();
  for (const p of schlag.values()) p.then((pl) => pl.stop()).catch(() => {});
}

const schlag = new Map<SchlagwerkKlang, Promise<Tone.Player>>();

/** Ungestimmtes Schlagwerk (Becken, Große Trommel, Triangel …) einmal anschlagen */
export async function spieleSchlag(name: SchlagwerkKlang): Promise<void> {
  await Tone.start();
  let p = schlag.get(name);
  if (!p) {
    p = new Promise<Tone.Player>((resolve, reject) => {
      const pl = new Tone.Player({
        url: `${import.meta.env.BASE_URL}samples/instrumente/schlagwerk/${name}.mp3`,
        fadeOut: 0.3,
        onload: () => resolve(pl),
        onerror: (e) => {
          schlag.delete(name);
          reject(e);
        },
      }).toDestination();
    });
    schlag.set(name, p);
  }
  const pl = await p;
  pl.stop();
  pl.start();
}
