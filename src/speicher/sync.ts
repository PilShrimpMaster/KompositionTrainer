import { pruefeSicherung, type Sicherung } from './backup';
import { sicherungEinlesen, sicherungErstellen } from './db';

/**
 * Abgleich zwischen Geräten über ein privates (geheimes) GitHub-Gist.
 * Der GitHub-Schlüssel liegt nur im Browser dieses Geräts und wird nie mit
 * gesichert; er braucht ausschließlich das Recht „gist“.
 */

const TOKEN_KEY = 'kt-sync-token';
const GIST_KEY = 'kt-sync-gist';
const ZULETZT_KEY = 'kt-sync-zuletzt';
export const SYNC_DATEI = 'kompositionstrainer-speicherstand.json';
const API = 'https://api.github.com';
export const TOKEN_LINK = 'https://github.com/settings/tokens/new?scopes=gist&description=KompositionsTrainer';
/** Wird ausgelöst, wenn ein Abgleich Daten von einem anderen Gerät übernommen hat */
export const DATEN_GEAENDERT = 'kt-daten-geaendert';

export type SyncZustand = 'aus' | 'laeuft' | 'ok' | 'fehler';
export interface SyncStatus {
  zustand: SyncZustand;
  meldung?: string;
  zuletzt?: number;
}

function lesen(k: string): string | null {
  try {
    return localStorage.getItem(k);
  } catch {
    return null;
  }
}
function schreiben(k: string, v: string | null) {
  try {
    if (v === null) localStorage.removeItem(k);
    else localStorage.setItem(k, v);
  } catch {
    /* ignorieren */
  }
}

export const istVerbunden = () => !!lesen(TOKEN_KEY);

let status: SyncStatus = { zustand: istVerbunden() ? 'ok' : 'aus', zuletzt: Number(lesen(ZULETZT_KEY)) || undefined };
const hoerer = new Set<(s: SyncStatus) => void>();

export function syncStatus(): SyncStatus {
  return status;
}
export function aufStatus(f: (s: SyncStatus) => void): () => void {
  hoerer.add(f);
  return () => hoerer.delete(f);
}
function setze(s: Partial<SyncStatus>) {
  status = { ...status, ...s };
  for (const f of hoerer) f(status);
}

/** Vergleichbare Form ohne Erstellungszeit und mit sortierten Schlüsseln */
export function vergleichbar(s: Omit<Sicherung, 'erstellt'> & { erstellt?: number }): string {
  const sortiert = (x: unknown): unknown => {
    if (Array.isArray(x)) return x.map(sortiert);
    if (x && typeof x === 'object')
      return Object.fromEntries(
        Object.keys(x)
          .sort()
          .map((k) => [k, sortiert((x as Record<string, unknown>)[k])]),
      );
    return x;
  };
  const rest: Record<string, unknown> = { ...s };
  delete rest.erstellt;
  return JSON.stringify(sortiert(rest));
}

class SyncFehler extends Error {
  constructor(
    message: string,
    public code?: number,
  ) {
    super(message);
  }
}

async function api<T>(token: string, pfad: string, init: RequestInit = {}): Promise<T> {
  let r: Response;
  try {
    r = await fetch(API + pfad, {
      ...init,
      cache: 'no-store',
      headers: {
        Accept: 'application/vnd.github+json',
        Authorization: `Bearer ${token}`,
        'X-GitHub-Api-Version': '2022-11-28',
        ...(init.body ? { 'Content-Type': 'application/json' } : {}),
      },
    });
  } catch {
    throw new SyncFehler('Keine Verbindung zu GitHub. Der Abgleich wird später nachgeholt.');
  }
  if (r.status === 401) throw new SyncFehler('Der GitHub-Schlüssel ist ungültig oder abgelaufen. Bitte neu verbinden.', 401);
  if (r.status === 403) throw new SyncFehler('GitHub verweigert den Zugriff. Hat der Schlüssel das Recht „gist“?', 403);
  if (!r.ok) throw new SyncFehler(`GitHub antwortet mit Fehler ${r.status}.`, r.status);
  return (await r.json()) as T;
}

interface GistDatei {
  content?: string;
  truncated?: boolean;
  raw_url?: string;
}
interface Gist {
  id: string;
  files: Record<string, GistDatei>;
}

async function gistSuchen(token: string): Promise<string | null> {
  for (let seite = 1; seite <= 10; seite++) {
    const liste = await api<Gist[]>(token, `/gists?per_page=100&page=${seite}`);
    const g = liste.find((x) => x.files && SYNC_DATEI in x.files);
    if (g) return g.id;
    if (liste.length < 100) break;
  }
  return null;
}

async function gistAnlegen(token: string): Promise<string> {
  const s = await sicherungErstellen();
  const g = await api<Gist>(token, '/gists', {
    method: 'POST',
    body: JSON.stringify({
      description: 'KompositionsTrainer: Speicherstand für den Abgleich zwischen Geräten (bitte nicht löschen)',
      public: false,
      files: { [SYNC_DATEI]: { content: JSON.stringify(s) } },
    }),
  });
  return g.id;
}

async function dateiInhalt(d: GistDatei | undefined): Promise<string | null> {
  if (!d) return null;
  if (!d.truncated && d.content !== undefined) return d.content;
  if (!d.raw_url) return null;
  const r = await fetch(d.raw_url, { cache: 'no-store' });
  if (!r.ok) throw new SyncFehler('Der gespeicherte Stand konnte nicht geladen werden.');
  return r.text();
}

let laufend: Promise<boolean> | null = null;

/**
 * Holt den Stand vom Gist, führt ihn mit diesem Gerät zusammen und schreibt den
 * gemeinsamen Stand zurück. Liefert true, wenn hier Daten dazugekommen sind.
 */
export function abgleichen(): Promise<boolean> {
  if (!laufend) laufend = abgleichIntern().finally(() => (laufend = null));
  return laufend;
}

async function abgleichIntern(nochmal = true): Promise<boolean> {
  const token = lesen(TOKEN_KEY);
  if (!token) {
    setze({ zustand: 'aus', meldung: undefined });
    return false;
  }
  setze({ zustand: 'laeuft', meldung: undefined });
  try {
    let id = lesen(GIST_KEY);
    if (!id) {
      id = (await gistSuchen(token)) ?? (await gistAnlegen(token));
      schreiben(GIST_KEY, id);
    }
    let gist: Gist;
    try {
      gist = await api<Gist>(token, `/gists/${id}`);
    } catch (e) {
      if (e instanceof SyncFehler && e.code === 404 && nochmal) {
        // Gist wurde gelöscht: neu suchen bzw. anlegen
        schreiben(GIST_KEY, null);
        return abgleichIntern(false);
      }
      throw e;
    }
    const vorher = vergleichbar(await sicherungErstellen());
    const inhalt = await dateiInhalt(gist.files?.[SYNC_DATEI]);
    let fremd: Sicherung | null = null;
    if (inhalt) {
      fremd = pruefeSicherung(JSON.parse(inhalt));
      await sicherungEinlesen(fremd);
    }
    const jetzt = await sicherungErstellen();
    const neu = vergleichbar(jetzt);
    if (!fremd || vergleichbar(fremd) !== neu) {
      await api(token, `/gists/${id}`, {
        method: 'PATCH',
        body: JSON.stringify({ files: { [SYNC_DATEI]: { content: JSON.stringify(jetzt) } } }),
      });
    }
    const zuletzt = Date.now();
    schreiben(ZULETZT_KEY, String(zuletzt));
    setze({ zustand: 'ok', zuletzt });
    const geaendert = neu !== vorher;
    if (geaendert) window.dispatchEvent(new Event(DATEN_GEAENDERT));
    return geaendert;
  } catch (e) {
    const meldung =
      e instanceof SyncFehler ? e.message : e instanceof SyntaxError ? 'Der gespeicherte Stand auf GitHub ist beschädigt.' : (e as Error).message;
    setze({ zustand: 'fehler', meldung });
    throw e instanceof SyncFehler ? e : new SyncFehler(meldung);
  }
}

/** Prüft den Schlüssel, sucht bzw. legt das Gist an und gleicht sofort ab. */
export async function verbinden(token: string): Promise<boolean> {
  const t = token.trim();
  if (!t) throw new SyncFehler('Bitte einen GitHub-Schlüssel eintragen.');
  schreiben(TOKEN_KEY, t);
  schreiben(GIST_KEY, null);
  try {
    return await abgleichen();
  } catch (e) {
    if ((e as SyncFehler).code === 401 || (e as SyncFehler).code === 403) trennen(status.meldung);
    throw e;
  }
}

export function trennen(meldung?: string) {
  schreiben(TOKEN_KEY, null);
  schreiben(GIST_KEY, null);
  setze({ zustand: meldung ? 'fehler' : 'aus', meldung });
}

let gestartet = false;
/** Gleicht beim Start, beim Zurückkehren zur App, beim Verlassen und alle paar Minuten ab. */
export function automatischAbgleichen() {
  if (gestartet || typeof window === 'undefined') return;
  gestartet = true;
  const still = () => {
    if (istVerbunden()) abgleichen().catch(() => {});
  };
  still();
  document.addEventListener('visibilitychange', still);
  window.setInterval(() => {
    if (document.visibilityState === 'visible') still();
  }, 3 * 60 * 1000);
}
