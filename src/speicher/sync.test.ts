import 'fake-indexeddb/auto';
import { beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { emptyDoc } from '../editor/state';
import { lokalZusammenfuehren } from './lokal';

class Mem implements Storage {
  private m = new Map<string, string>();
  get length() {
    return this.m.size;
  }
  clear() {
    this.m.clear();
  }
  getItem(k: string) {
    return this.m.get(k) ?? null;
  }
  key(i: number) {
    return [...this.m.keys()][i] ?? null;
  }
  removeItem(k: string) {
    this.m.delete(k);
  }
  setItem(k: string, v: string) {
    this.m.set(k, String(v));
  }
}

beforeAll(() => {
  vi.stubGlobal('localStorage', new Mem());
  vi.stubGlobal('window', { dispatchEvent: () => true });
});

describe('Lernstand zusammenführen', () => {
  it('vereinigt Lektionen, behält das bessere Quiz und den weiteren Schritt', () => {
    const m = lokalZusammenfuehren(
      {
        'kt-erledigt-v1': '["lektion:a"]',
        'kt-quiz-v1': JSON.stringify({ a: { beste: 3, von: 5, datum: '2026-11-01' } }),
        'kt-lektion-schritt-a': '2',
        'kt-tab': 'lernen',
      },
      {
        'kt-erledigt-v1': '["lektion:b","lektion:a"]',
        'kt-quiz-v1': JSON.stringify({ a: { beste: 5, von: 5, datum: '2026-10-01' }, b: { beste: 4, von: 5, datum: '2026-10-02' } }),
        'kt-lektion-schritt-a': '4',
        'kt-ki-schluessel': 'geheim',
        'kt-beats-v1': '[{"name":"x"}]',
      },
    );
    expect(JSON.parse(m['kt-erledigt-v1']).sort()).toEqual(['lektion:a', 'lektion:b']);
    const q = JSON.parse(m['kt-quiz-v1']);
    expect(q.a.beste).toBe(5);
    expect(q.b.beste).toBe(4);
    expect(m['kt-lektion-schritt-a']).toBe('4');
    expect(m['kt-beats-v1']).toBe('[{"name":"x"}]');
    expect(m['kt-ki-schluessel']).toBeUndefined();
  });
});

describe('Sicherung mit Lernstand und Löschungen', () => {
  beforeEach(async () => {
    const { db } = await import('./db');
    await db.stuecke.clear();
    localStorage.clear();
  });

  it('nimmt den Lernstand mit, aber keine Schlüssel', async () => {
    const { sicherungErstellen } = await import('./db');
    localStorage.setItem('kt-erledigt-v1', '["lektion:x"]');
    localStorage.setItem('kt-ki-schluessel', 'sk-geheim');
    localStorage.setItem('kt-sync-token', 'ghp_geheim');
    const s = await sicherungErstellen();
    expect(s.lokal).toEqual({ 'kt-erledigt-v1': '["lektion:x"]' });
    expect(JSON.stringify(s)).not.toContain('geheim');
  });

  it('holt gelöschte Stücke nicht zurück', async () => {
    const { alleStuecke, sicherungEinlesen, sicherungErstellen, stueckLoeschen, stueckSpeichern } = await import('./db');
    const a = await stueckSpeichern({ ...emptyDoc(), title: 'Weg damit' });
    await stueckSpeichern({ ...emptyDoc(), title: 'Bleibt' });
    const anderesGeraet = JSON.parse(JSON.stringify(await sicherungErstellen()));
    await stueckLoeschen(a.id);
    await sicherungEinlesen(anderesGeraet);
    expect((await alleStuecke()).map((s) => s.titel)).toEqual(['Bleibt']);
    // und das andere Gerät löscht es beim nächsten Abgleich ebenfalls
    const hier = JSON.parse(JSON.stringify(await sicherungErstellen()));
    const { db } = await import('./db');
    await db.stuecke.bulkPut(anderesGeraet.stuecke);
    localStorage.removeItem('kt-geloescht-v1');
    await sicherungEinlesen(hier);
    expect((await alleStuecke()).map((s) => s.titel)).toEqual(['Bleibt']);
  });
});

describe('Abgleich über ein Gist', () => {
  it('legt das Gist an, holt fremden Stand und schreibt den gemeinsamen zurück', async () => {
    const { db, sicherungErstellen } = await import('./db');
    await db.stuecke.clear();
    localStorage.clear();
    const { verbinden, SYNC_DATEI } = await import('./sync');
    localStorage.setItem('kt-erledigt-v1', '["lektion:pc"]');
    const fremd = { ...(await sicherungErstellen()), lokal: { 'kt-erledigt-v1': '["lektion:ipad"]' } };
    let gespeichert = JSON.stringify(fremd);
    const aufrufe: string[] = [];
    vi.stubGlobal('fetch', async (url: string, init: RequestInit = {}) => {
      const m = init.method ?? 'GET';
      aufrufe.push(`${m} ${url.replace('https://api.github.com', '')}`);
      expect((init.headers as Record<string, string>).Authorization).toBe('Bearer ghp_test');
      if (m === 'GET' && url.includes('/gists?')) return new Response(JSON.stringify([{ id: 'g1', files: { [SYNC_DATEI]: {} } }]));
      if (m === 'GET') return new Response(JSON.stringify({ id: 'g1', files: { [SYNC_DATEI]: { content: gespeichert } } }));
      if (m === 'PATCH') {
        gespeichert = JSON.parse(String(init.body)).files[SYNC_DATEI].content;
        return new Response('{}');
      }
      return new Response('', { status: 500 });
    });
    expect(await verbinden('ghp_test')).toBe(true);
    expect(JSON.parse(localStorage.getItem('kt-erledigt-v1')!).sort()).toEqual(['lektion:ipad', 'lektion:pc']);
    expect(JSON.parse(JSON.parse(gespeichert).lokal['kt-erledigt-v1']).sort()).toEqual(['lektion:ipad', 'lektion:pc']);
    expect(aufrufe).toEqual(['GET /gists?per_page=100&page=1', 'GET /gists/g1', 'PATCH /gists/g1']);
    expect(gespeichert).not.toContain('ghp_test');
  });

  it('trennt bei ungültigem Schlüssel mit deutscher Meldung', async () => {
    const { verbinden, istVerbunden, syncStatus } = await import('./sync');
    vi.stubGlobal('fetch', async () => new Response('', { status: 401 }));
    await expect(verbinden('ghp_falsch')).rejects.toThrow('ungültig');
    expect(istVerbunden()).toBe(false);
    expect(syncStatus().zustand).toBe('fehler');
  });
});
