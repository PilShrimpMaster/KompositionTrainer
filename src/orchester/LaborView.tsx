import { useEffect, useMemo, useState } from 'react';
import { playNote, spieleKlaenge, stoppeKlaenge, type KlangTon } from '../audio/player';
import { parseAkkordsymbol } from '../jazz/akkordsymbol';
import { instrument } from '../model/instrumente';
import { germanNameWithOctave, spellMidi, toMidi, toToneName } from '../model/pitch';
import type { Pitch } from '../model/types';
import { analysiere, besetzung, BESETZUNGEN, LABOR_VORLAGEN, tonOptionen, vorlageBelegung, type Belegung } from './labor';

const SPEICHER = 'kt-orchesterlabor-v1';
const SCHNELL = ['C', 'Am', 'F', 'G7', 'Dm7', 'Cmaj7', 'E', 'Bbmaj7'];

interface Zustand {
  besetzung: string;
  akkord: string;
  /** Ton je Platz als MIDI-Zahl (klingend) oder null */
  toene: (number | null)[];
  vorlage?: string;
}

function lade(): Zustand {
  try {
    const z = JSON.parse(localStorage.getItem(SPEICHER) ?? 'null') as Zustand | null;
    if (z && Array.isArray(z.toene) && parseAkkordsymbol(z.akkord)) return z;
  } catch {
    /* ignorieren */
  }
  const { besetzung: b, belegung } = vorlageBelegung(LABOR_VORLAGEN[0]);
  return { besetzung: b.id, akkord: LABOR_VORLAGEN[0].akkord, toene: belegung.map((p) => (p ? toMidi(p) : null)), vorlage: LABOR_VORLAGEN[0].id };
}

const FAMILIE_NAME: Record<string, string> = { holz: 'Holzbläser', saxophon: 'Holzbläser', blech: 'Blechbläser', schlagwerk: 'Pauken', harfe: 'Harfe', tasten: 'Harfe', streicher: 'Streicher' };
const FAMILIE_KLASSE: Record<string, string> = { holz: 'g-holz', saxophon: 'g-holz', blech: 'g-blech', schlagwerk: 'g-schlag', harfe: 'g-harfe', tasten: 'g-harfe', streicher: 'g-streicher' };

/** Orchesterlabor: einen Akkord auf das Orchester verteilen, anhören und beurteilen lassen */
export function LaborView() {
  const [z, setZ] = useState<Zustand>(lade);
  const [eingabe, setEingabe] = useState(z.akkord);
  const b = besetzung(z.besetzung);
  const akkord = parseAkkordsymbol(z.akkord)!;
  const optionen = useMemo(() => b.plaetze.map((pl) => tonOptionen(pl.instrument, akkord)), [b, akkord]);
  const belegung: Belegung = z.toene.map((m, k) => (m === null ? null : (optionen[k]?.find((p) => toMidi(p) === m) ?? null)));
  const analyse = useMemo(() => analysiere(b.plaetze, belegung, akkord), [b, belegung, akkord]);
  const vorlage = LABOR_VORLAGEN.find((v) => v.id === z.vorlage);

  useEffect(() => {
    try {
      localStorage.setItem(SPEICHER, JSON.stringify(z));
    } catch {
      /* ignorieren */
    }
  }, [z]);
  useEffect(() => () => stoppeKlaenge(), []);

  function setzeTon(k: number, m: number | null) {
    const toene = b.plaetze.map((_, j) => (j === k ? m : (z.toene[j] ?? null)));
    setZ({ ...z, toene, vorlage: undefined });
    if (m !== null) playNote(toToneName(spellMidi(m, 0)), 1.2, 0.7, instrument(b.plaetze[k].instrument)!.klang).catch(() => {});
  }

  /** Neuer Akkord: Jede Stimme geht zum nächstgelegenen Ton des neuen Akkords (Stimmführung) */
  function wechsleAkkord(text: string) {
    const neu = parseAkkordsymbol(text.trim());
    if (!neu) return;
    const toene = b.plaetze.map((pl, k) => {
      const alt = z.toene[k];
      if (alt === null || alt === undefined) return null;
      const opts = tonOptionen(pl.instrument, neu).map(toMidi);
      if (!opts.length) return null;
      return opts.reduce((best, m) => (Math.abs(m - alt) < Math.abs(best - alt) || (Math.abs(m - alt) === Math.abs(best - alt) && m < best) ? m : best));
    });
    setZ({ ...z, akkord: neu.text, toene, vorlage: undefined });
    setEingabe(neu.text);
  }

  function ladeVorlage(id: string) {
    const v = LABOR_VORLAGEN.find((x) => x.id === id);
    if (!v) return;
    const r = vorlageBelegung(v);
    setZ({ besetzung: r.besetzung.id, akkord: v.akkord, toene: r.belegung.map((p) => (p ? toMidi(p) : null)), vorlage: v.id });
    setEingabe(v.akkord);
  }

  function wechsleBesetzung(id: string) {
    const nb = besetzung(id);
    // Töne gleicher Plätze übernehmen
    const toene = nb.plaetze.map((pl) => {
      const k = b.plaetze.findIndex((x) => x.label === pl.label && x.instrument === pl.instrument);
      return k >= 0 ? (z.toene[k] ?? null) : null;
    });
    setZ({ ...z, besetzung: id, toene, vorlage: undefined });
  }

  function klaenge(arpeggiert: boolean): KlangTon[] {
    return analyse.toene.map((t, k) => ({
      note: toToneName(t.pitch),
      start: arpeggiert ? k * 0.5 : 0,
      dauer: arpeggiert ? analyse.toene.length * 0.5 - k * 0.5 + 2 : 4,
      klang: t.instrument.klang,
      velocity: 0.62,
    }));
  }

  let gruppe = '';
  const maxGewicht = Math.max(1, ...analyse.gewichte.map((g) => g.wert));

  return (
    <div className="labor">
      <section className="labor-steuerung">
        <label className="field">
          <span>Vorlage</span>
          <select value={z.vorlage ?? ''} onChange={(e) => ladeVorlage(e.target.value)}>
            <option value="">Eigene Verteilung</option>
            {LABOR_VORLAGEN.map((v) => (
              <option key={v.id} value={v.id}>
                {v.name}
              </option>
            ))}
          </select>
        </label>
        <label className="field">
          <span>Besetzung</span>
          <select value={b.id} onChange={(e) => wechsleBesetzung(e.target.value)}>
            {BESETZUNGEN.map((x) => (
              <option key={x.id} value={x.id}>
                {x.name}
              </option>
            ))}
          </select>
        </label>
        <form
          className="field labor-akkord"
          onSubmit={(e) => {
            e.preventDefault();
            wechsleAkkord(eingabe);
          }}
        >
          <span>Akkord (Symbol, z. B. C, Am, G7, Bbmaj7)</span>
          <div className="labor-akkord-zeile">
            <input type="text" value={eingabe} onChange={(e) => setEingabe(e.target.value)} aria-label="Akkordsymbol" aria-invalid={!parseAkkordsymbol(eingabe.trim())} />
            <button type="submit" className="secondary">
              Übernehmen
            </button>
          </div>
          <div className="labor-schnell">
            {SCHNELL.map((s) => (
              <button key={s} type="button" className={`secondary small ${s === z.akkord ? 'is-on' : ''}`} onClick={() => wechsleAkkord(s)}>
                {s}
              </button>
            ))}
          </div>
        </form>
      </section>

      {vorlage && <p className="labor-vorlage-text">{vorlage.text}</p>}

      <div className="labor-raster">
        <div className="labor-partitur" aria-label="Verteilung auf die Instrumente">
          {b.plaetze.map((pl, k) => {
            const i = instrument(pl.instrument)!;
            const fam = FAMILIE_NAME[i.familie];
            const kopf = fam !== gruppe ? ((gruppe = fam), <h3 key={`h${k}`}>{fam}</h3>) : null;
            const p = belegung[k];
            const rand = p && (toMidi(p) < i.lage[0] || toMidi(p) > i.lage[1]);
            return [
              kopf,
              <div key={pl.label} className={`labor-zeile ${p ? 'is-gesetzt' : ''}`}>
                <span className="labor-label" title={i.name}>
                  {pl.label}
                </span>
                <select value={p ? toMidi(p) : ''} onChange={(e) => setzeTon(k, e.target.value === '' ? null : Number(e.target.value))} aria-label={`Ton für ${pl.label}`}>
                  <option value="">—</option>
                  {optionen[k].map((o: Pitch) => {
                    const m = toMidi(o);
                    const r = m < i.lage[0] || m > i.lage[1];
                    return (
                      <option key={m} value={m}>
                        {germanNameWithOctave(o)}
                        {r ? ' (Randlage)' : ''}
                      </option>
                    );
                  })}
                </select>
                {rand && <span className="labor-rand">Randlage</span>}
              </div>,
            ];
          })}
          <button className="link" onClick={() => setZ({ ...z, toene: b.plaetze.map(() => null), vorlage: undefined })}>
            Alle Töne löschen
          </button>
        </div>

        <aside className="labor-auswertung">
          <div className="json-actions">
            <button onClick={() => spieleKlaenge(klaenge(false), 60).catch(() => {})} disabled={!analyse.toene.length}>
              ▶ Anhören
            </button>
            <button className="secondary" onClick={() => spieleKlaenge(klaenge(true), 120).catch(() => {})} disabled={!analyse.toene.length}>
              Von unten aufbauen
            </button>
            <button className="secondary" onClick={() => stoppeKlaenge()}>
              Stopp
            </button>
          </div>
          <div className="labor-bild">
            <Klangsaeule toene={analyse.toene} />
            <div className="labor-gewichte">
              <h3>Gewicht im Forte</h3>
              {analyse.gewichte.map((g) => (
                <div key={g.stufe} className="labor-gewicht">
                  <span>{g.name}</span>
                  <span className="labor-balken">
                    <span style={{ width: `${(g.wert / maxGewicht) * 100}%` }} />
                  </span>
                </div>
              ))}
              <p className="meta">Grob gewichtet: Trompete, Posaune und Tuba zählen doppelt so viel wie ein Horn, ein Horn doppelt so viel wie ein Holzbläser; Streichergruppen wie ein Horn.</p>
            </div>
          </div>
          <ul className="labor-hinweise">
            {analyse.hinweise.map((h, k) => (
              <li key={k} className={`is-${h.art}`}>
                {h.art === 'warnung' ? '⚠ ' : h.art === 'ok' ? '✓ ' : ''}
                {h.text}
              </li>
            ))}
          </ul>
        </aside>
      </div>
    </div>
  );
}

/** Klangsäule: jeder Ton als Punkt auf einer Tonhöhenachse, farbig nach Familie */
function Klangsaeule({ toene }: { toene: ReturnType<typeof analysiere>['toene'] }) {
  const lo = 24;
  const hi = 108;
  const H = 300;
  const y = (m: number) => H - ((m - lo) / (hi - lo)) * H + 14;
  const spalten = ['g-holz', 'g-blech', 'g-schlag', 'g-harfe', 'g-streicher'];
  const x0 = 34;
  const dx = 18;
  return (
    <svg className="klangsaeule" viewBox={`0 0 ${x0 + dx * spalten.length + 8} ${H + 24}`} role="img" aria-label="Klangsäule: die Töne von unten nach oben">
      {Array.from({ length: 8 }, (_, k) => 24 + 12 * k).map((m) => (
        <g key={m}>
          <line x1={x0 - 4} x2={x0 + dx * spalten.length} y1={y(m)} y2={y(m)} className="umfang-gitter" />
          <text x={x0 - 8} y={y(m) + 3} textAnchor="end" className="umfang-achse">
            {germanNameWithOctave(spellMidi(m, 0))}
          </text>
        </g>
      ))}
      {toene.map((t, k) => {
        const s = spalten.indexOf(FAMILIE_KLASSE[t.instrument.familie]);
        return (
          <circle key={k} cx={x0 + dx * s + dx / 2} cy={y(t.midi)} r={5} className={`saeule-punkt ${FAMILIE_KLASSE[t.instrument.familie]}`}>
            <title>
              {t.label}: {germanNameWithOctave(t.pitch)}
            </title>
          </circle>
        );
      })}
    </svg>
  );
}
