/**
 * Lernstand, der im localStorage liegt (gelesene Lektionen, Quiz, Lektionsschritt,
 * Einstufung, eigene Beats). Er wird mit gesichert und beim Abgleich zwischen
 * Geräten zusammengeführt. Gerätespezifisches (offener Tab, Entwürfe, API- und
 * Sync-Schlüssel) bleibt bewusst draußen.
 */

export const ERLEDIGT_KEY = 'kt-erledigt-v1';
export const QUIZ_KEY = 'kt-quiz-v1';
export const EINSTUFUNG_KEY = 'kt-einstufung-datum';
export const BEATS_KEY = 'kt-beats-v1';
export const SCHRITT_PREFIX = 'kt-lektion-schritt-';
export const GELOESCHT_KEY = 'kt-geloescht-v1';

const FESTE_KEYS = [ERLEDIGT_KEY, QUIZ_KEY, EINSTUFUNG_KEY, BEATS_KEY];

export type LokalerStand = Record<string, string>;
/** Gelöschte Stücke und Werke: `stueck:<id>` bzw. `werk:<id>` → Zeitpunkt des Löschens */
export type Geloescht = Record<string, number>;

export function wirdGesichert(key: string): boolean {
  return FESTE_KEYS.includes(key) || key.startsWith(SCHRITT_PREFIX);
}

function speicher(): Storage | null {
  try {
    return typeof localStorage === 'undefined' ? null : localStorage;
  } catch {
    return null;
  }
}

export function lokalLesen(s: Storage | null = speicher()): LokalerStand {
  const stand: LokalerStand = {};
  if (!s) return stand;
  try {
    for (let i = 0; i < s.length; i++) {
      const k = s.key(i);
      if (k && wirdGesichert(k)) {
        const v = s.getItem(k);
        if (v !== null) stand[k] = v;
      }
    }
  } catch {
    /* gesperrt */
  }
  return stand;
}

export function lokalSchreiben(stand: LokalerStand, s: Storage | null = speicher()) {
  if (!s) return;
  for (const [k, v] of Object.entries(stand)) {
    if (!wirdGesichert(k)) continue;
    try {
      if (s.getItem(k) !== v) s.setItem(k, v);
    } catch {
      /* Speicher voll oder gesperrt */
    }
  }
}

function json<T>(v: string | undefined, leer: T): T {
  if (v === undefined) return leer;
  try {
    return (JSON.parse(v) as T) ?? leer;
  } catch {
    return leer;
  }
}

interface Quiz {
  beste: number;
  von: number;
  datum: string;
}

function quizMischen(a: Record<string, Quiz>, b: Record<string, Quiz>): Record<string, Quiz> {
  const m = { ...a };
  for (const [modul, q] of Object.entries(b)) {
    const alt = m[modul];
    if (!alt) m[modul] = q;
    else if (alt.von === q.von) {
      if (q.beste > alt.beste) m[modul] = q;
    } else if ((q.datum ?? '') > (alt.datum ?? '')) m[modul] = q;
  }
  return m;
}

/** Führt zwei Lernstände zusammen, sodass nichts Erreichtes verloren geht. */
export function lokalZusammenfuehren(lokal: LokalerStand, fremd: LokalerStand): LokalerStand {
  const m: LokalerStand = { ...lokal };
  for (const [k, v] of Object.entries(fremd)) {
    if (!wirdGesichert(k)) continue;
    const alt = m[k];
    if (alt === undefined || alt === v) {
      m[k] = v;
      continue;
    }
    if (k === ERLEDIGT_KEY) {
      const a = json<string[]>(alt, []);
      const b = json<string[]>(v, []);
      m[k] = JSON.stringify([...new Set([...(Array.isArray(a) ? a : []), ...(Array.isArray(b) ? b : [])])]);
    } else if (k === QUIZ_KEY) {
      m[k] = JSON.stringify(quizMischen(json(alt, {}), json(v, {})));
    } else if (k === BEATS_KEY) {
      const a = json<{ name: string }[]>(alt, []);
      const b = json<{ name: string }[]>(v, []);
      const namen = new Set(a.map((x) => x.name));
      m[k] = JSON.stringify([...a, ...b.filter((x) => x && !namen.has(x.name))].slice(0, 30));
    } else if (k.startsWith(SCHRITT_PREFIX)) {
      m[k] = String(Math.max(Number(alt) || 0, Number(v) || 0));
    }
    // Einstufungsdatum: der vorhandene Wert bleibt
  }
  return m;
}

export function geloeschtLesen(s: Storage | null = speicher()): Geloescht {
  try {
    return json<Geloescht>(s?.getItem(GELOESCHT_KEY) ?? undefined, {});
  } catch {
    return {};
  }
}

export function geloeschtSchreiben(g: Geloescht, s: Storage | null = speicher()) {
  try {
    s?.setItem(GELOESCHT_KEY, JSON.stringify(g));
  } catch {
    /* ignorieren */
  }
}

export function geloeschtMerken(id: string, s: Storage | null = speicher()) {
  geloeschtSchreiben({ ...geloeschtLesen(s), [id]: Date.now() }, s);
}

export function geloeschtZusammenfuehren(a: Geloescht, b: Geloescht): Geloescht {
  const m = { ...a };
  for (const [k, t] of Object.entries(b)) if (!(m[k] >= t)) m[k] = t;
  return m;
}
