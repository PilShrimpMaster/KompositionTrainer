import { useEffect, useState } from 'react';
import { playNote, spieleKlaenge, spieleSchlag, stoppeKlaenge } from '../audio/player';
import { instrument, klingend, lageText, partiturRang, umfangText, type Instrument } from '../model/instrumente';
import { germanNameWithOctave, spellMidi, toToneName } from '../model/pitch';
import { useNavigation } from '../navigation';
import { ATLAS, atlasEintrag, GRUPPEN, type AtlasEintrag, type Gruppe } from './atlas';
import { Klaviatur } from './Klaviatur';
import { phraseZuToenen } from './phrase';

const SCHLUESSEL: Record<string, string> = { treble: 'Violinschlüssel', bass: 'Bassschlüssel', alto: 'Altschlüssel', tenor: 'Tenorschlüssel' };

const nameVon = (e: AtlasEintrag) => (e.instrument ? instrument(e.instrument)!.name : e.name!);

interface Props {
  auswahl: string | null;
  onAuswahl: (id: string | null) => void;
}

/** Instrumentenatlas: Übersicht über alle Orchesterinstrumente und je eine Seite pro Instrument */
export function AtlasView({ auswahl, onAuswahl }: Props) {
  const e = auswahl ? atlasEintrag(auswahl) : undefined;
  useEffect(() => () => stoppeKlaenge(), []);
  return (
    <div className="atlas">
      <nav className="atlas-liste" aria-label="Instrumente">
        <button className={!e ? 'is-on' : ''} onClick={() => onAuswahl(null)}>
          Übersicht: Umfänge und Partitur
        </button>
        {GRUPPEN.map((g) => (
          <div key={g.id} className="atlas-gruppe">
            <h3>{g.name}</h3>
            {ATLAS.filter((a) => a.gruppe === g.id).map((a) => (
              <button key={a.id} className={auswahl === a.id ? 'is-on' : ''} onClick={() => onAuswahl(a.id)} aria-current={auswahl === a.id}>
                {nameVon(a)}
              </button>
            ))}
          </div>
        ))}
      </nav>
      <div className="atlas-inhalt">{e ? <InstrumentSeite key={e.id} e={e} /> : <Uebersicht onAuswahl={onAuswahl} />}</div>
    </div>
  );
}

function Abspielen({ label, onSpiel }: { label: string; onSpiel: () => Promise<unknown> }) {
  const [laeuft, setLaeuft] = useState(false);
  return (
    <button
      className="secondary small"
      disabled={laeuft}
      onClick={async () => {
        setLaeuft(true);
        try {
          const s = await onSpiel();
          await new Promise((r) => setTimeout(r, typeof s === 'number' ? Math.min(s, 6) * 1000 : 600));
        } catch {
          /* Klang nicht geladen */
        }
        setLaeuft(false);
      }}
    >
      ▶ {label}
    </button>
  );
}

function InstrumentSeite({ e }: { e: AtlasEintrag }) {
  const i = e.instrument ? instrument(e.instrument)! : undefined;
  const nav = useNavigation();
  const [aktiv, setAktiv] = useState<number | null>(null);
  const gruppe = GRUPPEN.find((g) => g.id === e.gruppe)!;

  function ton(m: number) {
    setAktiv(m);
    playNote(toToneName(spellMidi(m, 0)), 1.2, 0.75, i?.klang).catch(() => {});
  }

  return (
    <article className="atlas-seite">
      <header className="atlas-kopf">
        <p className="meta">{gruppe.name}</p>
        <h2>{nameVon(e)}</h2>
        <p className="atlas-fakten">
          <span>Partitur: {i?.kurz ?? e.kurz}</span>
          {i && <span>{SCHLUESSEL[i.schluessel]}</span>}
          {i && <span>{i.stimmung ? `${i.stimmung}, klingt ${i.transposition.name}` : i.transposition.halbtoene ? `klingt ${i.transposition.name}` : 'klingt wie notiert'}</span>}
        </p>
        <p className="atlas-besetzung">{e.besetzung}</p>
      </header>

      <div className="json-actions">
        {e.phrase && i && <Abspielen label="Typische Phrase" onSpiel={() => spieleKlaenge(phraseZuToenen(e.phrase!, i.klang), 92)} />}
        {e.schlag && <Abspielen label="Anhören" onSpiel={() => spieleSchlag(e.schlag!)} />}
        {e.lexikon && (
          <button className="link" onClick={() => nav.oeffneLexikon(e.lexikon)}>
            Im Lexikon
          </button>
        )}
      </div>

      <section className="atlas-abschnitt">
        <h3>Rolle im Orchester</h3>
        <p>{e.rolle}</p>
      </section>

      {i && (
        <section className="atlas-abschnitt">
          <h3>Umfang und Register</h3>
          <p>
            Umfang (klingend) <strong>{umfangText(i)}</strong>, gute Lage <strong>{lageText(i)}</strong>. Tipp auf eine Taste, um den Ton zu hören.
          </p>
          <div className="klaviatur-rahmen">
            <Klaviatur umfang={i.umfang} lage={i.lage} register={e.register} von={Math.max(21, i.umfang[0] - 5)} bis={Math.min(108, i.umfang[1] + 5)} onTon={ton} aktiv={aktiv} />
          </div>
          <p className="meta klav-legende">
            <span className="klav-legende-lage" /> gute Lage <span className="klav-legende-umfang" /> Randlage
          </p>
          <Transposition i={i} />
          <ul className="atlas-register">
            {e.register.map((r) => (
              <li key={r.name}>
                <strong>{r.name}</strong> <span className="meta">({germanNameWithOctave(spellMidi(r.von, 0))} bis {germanNameWithOctave(spellMidi(r.bis, 0))})</span>: {r.text}{' '}
                {r.phrase && <Abspielen label="Hören" onSpiel={() => spieleKlaenge(phraseZuToenen(r.phrase!, i.klang), 92)} />}
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className="atlas-abschnitt">
        <h3>So schreibst du dafür</h3>
        <ul>
          {e.schreiben.map((s) => (
            <li key={s}>{s}</li>
          ))}
        </ul>
      </section>

      <section className="atlas-abschnitt">
        <h3>Spieltechniken</h3>
        <ul className="atlas-techniken">
          {e.techniken.map((t) => (
            <li key={t.name}>
              <div>
                <strong>{t.name}</strong>
                {t.notation && <span className="meta"> · notiert: {t.notation}</span>}
                <p>{t.text}</p>
              </div>
              {t.schlag && <Abspielen label="Hören" onSpiel={() => spieleSchlag(t.schlag!)} />}
              {t.phrase && <Abspielen label="Hören" onSpiel={() => spieleKlaenge(phraseZuToenen(t.phrase!, t.klang ?? i?.klang), 92)} />}
            </li>
          ))}
        </ul>
      </section>

      <section className="atlas-abschnitt">
        <h3>Hörtipps</h3>
        <ul>
          {e.hoertipps.map((h) => (
            <li key={h}>{h}</li>
          ))}
        </ul>
      </section>
    </article>
  );
}

/** Wie man für ein transponierendes Instrument notiert: ein Beispielton notiert und klingend */
function Transposition({ i }: { i: Instrument }) {
  if (!i.transposition.halbtoene) return null;
  const notiert = { step: 'C' as const, octave: 5 };
  const klingt = klingend(notiert, i);
  return (
    <p className="atlas-transposition">
      Transponierend: Ein notiertes <strong>{germanNameWithOctave(notiert)}</strong> klingt als <strong>{germanNameWithOctave(klingt)}</strong>. In der Partitur steht die Stimme {i.transposition.halbtoene > 0 ? 'höher' : 'tiefer'}, als sie klingt
      {i.transposition.halbtoene % 12 ? ', mit eigenen Vorzeichen' : ''}.
    </p>
  );
}

const GRUPPEN_FARBE: Record<Gruppe, string> = { holz: 'g-holz', blech: 'g-blech', schlagwerk: 'g-schlag', 'harfe-tasten': 'g-harfe', streicher: 'g-streicher' };

/** Übersicht: alle Umfänge auf einer Achse, in Partiturreihenfolge */
function Uebersicht({ onAuswahl }: { onAuswahl: (id: string) => void }) {
  const zeilen = ATLAS.filter((a) => a.instrument)
    .map((a) => ({ a, i: instrument(a.instrument)! }))
    .sort((x, y) => partiturRang(x.i.id) - partiturRang(y.i.id));
  const lo = 21;
  const hi = 108;
  const L = 150;
  const B = 800;
  const H = 22;
  const px = (m: number) => L + ((m - lo) / (hi - lo)) * B;
  const cs = Array.from({ length: 8 }, (_, k) => 24 + 12 * k);
  return (
    <article className="atlas-seite">
      <h2>Das große Orchester</h2>
      <p>
        Die Partitur ist von oben nach unten immer gleich geordnet: <strong>Holzbläser</strong>, <strong>Blechbläser</strong>, <strong>Pauken und Schlagwerk</strong>, <strong>Harfe und Tasten</strong>, <strong>Streicher</strong>. Innerhalb jeder Gruppe steht das höchste Instrument oben. Die Balken zeigen den klingenden Umfang, dunkel die gute Lage. Tipp auf ein Instrument, um seine Seite zu öffnen.
      </p>
      <div className="umfang-rahmen">
        <svg className="umfang-chart" viewBox={`0 0 ${L + B + 10} ${zeilen.length * H + 24}`} role="list" aria-label="Umfänge aller Instrumente">
          {cs.map((m) => (
            <g key={m}>
              <line x1={px(m)} x2={px(m)} y1={0} y2={zeilen.length * H} className="umfang-gitter" />
              <text x={px(m)} y={zeilen.length * H + 16} textAnchor="middle" className="umfang-achse">
                {germanNameWithOctave(spellMidi(m, 0))}
              </text>
            </g>
          ))}
          {zeilen.map(({ a, i }, k) => (
            <g key={a.id} role="listitem" className={`umfang-zeile ${GRUPPEN_FARBE[a.gruppe]}`} onClick={() => onAuswahl(a.id)} transform={`translate(0 ${k * H})`}>
              <rect x={0} y={0} width={L + B} height={H} className="umfang-treffer" />
              <text x={L - 8} y={H / 2 + 5} textAnchor="end" className="umfang-name">
                {i.name}
              </text>
              <rect x={px(i.umfang[0])} y={5} width={px(i.umfang[1]) - px(i.umfang[0])} height={H - 10} rx={4} className="umfang-balken" />
              <rect x={px(i.lage[0])} y={5} width={px(i.lage[1]) - px(i.lage[0])} height={H - 10} rx={4} className="umfang-lage" />
            </g>
          ))}
        </svg>
      </div>
      <h3>Besetzungen im Wandel</h3>
      <table className="atlas-tabelle">
        <thead>
          <tr>
            <th>Orchester</th>
            <th>Holz</th>
            <th>Blech</th>
            <th>Schlagwerk, Harfe</th>
            <th>Streicher</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>Klassik (Haydn, Mozart)</td>
            <td>je 2 Flöten, Oboen, Fagotte; ab Mozart 2 Klarinetten</td>
            <td>2 Hörner, 2 Trompeten</td>
            <td>2 Pauken</td>
            <td>etwa 6 · 6 · 4 · 3 · 2</td>
          </tr>
          <tr>
            <td>Beethoven, Schubert</td>
            <td>je 2, dazu Piccolo und Kontrafagott</td>
            <td>2 bis 4 Hörner, 2 Trompeten, 3 Posaunen</td>
            <td>Pauken, im Finale der 9. Becken, Triangel, Große Trommel</td>
            <td>etwa 10 · 8 · 6 · 5 · 4</td>
          </tr>
          <tr>
            <td>Romantik (Brahms, Tschaikowsky, Dvořák)</td>
            <td>je 2 bis 3, dazu Piccolo, Englischhorn, Bassklarinette</td>
            <td>4 Hörner, 2 bis 3 Trompeten, 3 Posaunen, Tuba</td>
            <td>Pauken, Becken, Triangel, Harfe</td>
            <td>etwa 14 · 12 · 10 · 8 · 6</td>
          </tr>
          <tr>
            <td>Spätromantik (Mahler, Strauss)</td>
            <td>je 3 bis 5 mit allen Nebeninstrumenten</td>
            <td>6 bis 8 Hörner, 4 bis 6 Trompeten, 4 Posaunen, Tuba</td>
            <td>2 Paukisten, großes Schlagwerk, 2 Harfen, Celesta</td>
            <td>16 · 14 · 12 · 10 · 8</td>
          </tr>
        </tbody>
      </table>
      <p className="meta">Streicherzahlen: 1. Violinen · 2. Violinen · Bratschen · Violoncelli · Kontrabässe.</p>
      <h3>Lautstärke und Gewicht</h3>
      <p>
        Im Forte gilt nach Rimski-Korsakow grob: Eine Trompete oder Posaune wiegt zwei Hörner auf, ein Horn zwei Holzbläser. Im Piano sind alle Instrumente ungefähr gleich stark. Eine volle Streichergruppe hält gut gegen das Holz, gegen das Blech im Fortissimo aber nur mit Verdopplungen. Deshalb verdoppelt man Holzbläsermelodien im Tutti mit Streichern oder Hörnern, und das Blech spielt leiser, wenn das Holz die Melodie hat.
      </p>
    </article>
  );
}
