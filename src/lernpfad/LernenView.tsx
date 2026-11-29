import { useEffect, useRef, useState } from 'react';
import type { Fortschritt, ModulStatus } from '../speicher/backup';
import { alleErgebnisse, alleFortschritte, dauerhaftSpeichern, sicherungEinlesen, sicherungErstellen } from '../speicher/db';
import { MODULE, STUFEN } from './module';
import { UEBUNGEN, type UebungTyp } from '../uebungen/aufgaben';
import { UebungView } from '../uebungen/UebungView';
import { istErledigt } from './erledigt';
import { LEKTIONEN, lektionFuer } from './lektionen';
import { bestanden, quizErgebnisse } from './quiz';
import { LektionView } from './LektionView';
import { EinstufungView, letzteEinstufung } from './EinstufungView';
import { SyncPanel } from '../speicher/SyncPanel';
import { DATEN_GEAENDERT } from '../speicher/sync';
import { allePlaene, faellige, schwaeche, tagesrunde, tagVon, type Plan } from '../uebungen/wiederholung';

const anzahl = (n: number, eins: string, viele: string) => `${n} ${n === 1 ? eins : viele}`;

const STATUS_TEXT: Record<ModulStatus, string> = {
  offen: 'offen',
  begonnen: 'begonnen',
  sicher: 'sicher',
  uebersprungen: 'übersprungen',
};

/** Überblick über den Lernpfad mit Fortschritt je Modul und der Datensicherung. */
export function LernenView() {
  const [fortschritt, setFortschritt] = useState<Map<string, Fortschritt>>(new Map());
  const [dauerhaft, setDauerhaft] = useState<boolean | null>(null);
  const [meldung, setMeldung] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const [aktiv, setAktiv] = useState<UebungTyp | null>(null);
  const [lektion, setLektion] = useState<string | null>(null);
  const [einstufung, setEinstufung] = useState(false);
  const [plaene, setPlaene] = useState<Plan[]>([]);
  const [runde, setRunde] = useState<UebungTyp[] | null>(null);

  async function laden() {
    const liste = await alleFortschritte();
    setFortschritt(new Map(liste.map((f) => [f.modul, f])));
    setPlaene(allePlaene(await alleErgebnisse()));
  }

  useEffect(() => {
    laden().catch(() => setMeldung('Der Fortschritt konnte nicht geladen werden.'));
    dauerhaftSpeichern().then(setDauerhaft);
    // Stand von einem anderen Gerät übernommen: neu laden
    const neu = () => laden().catch(() => {});
    window.addEventListener(DATEN_GEAENDERT, neu);
    return () => window.removeEventListener(DATEN_GEAENDERT, neu);
  }, []);

  async function exportieren() {
    const s = await sicherungErstellen();
    const blob = new Blob([JSON.stringify(s, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `kompositionstrainer-sicherung-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    setMeldung(`Sicherung erstellt: ${anzahl(s.stuecke.length, 'Stück', 'Stücke')}, ${anzahl(s.fortschritt.length, 'Modul', 'Module')}.`);
  }

  async function importieren(file: File) {
    try {
      const r = await sicherungEinlesen(JSON.parse(await file.text()));
      await laden();
      setMeldung(
        `Sicherung eingelesen: ${anzahl(r.stuecke, 'Stück', 'Stücke')}, ${anzahl(r.module, 'Modul', 'Module')}. Neuere Stände wurden behalten.`,
      );
    } catch (e) {
      setMeldung(e instanceof SyntaxError ? 'Die Datei ist kein gültiges JSON.' : (e as Error).message);
    }
  }

  if (runde) {
    return (
      <UebungView
        folge={runde}
        titel={lektion ? 'Praxisteil' : 'Wiederholung'}
        zurueck={lektion ? 'Lektion' : 'Lernpfad'}
        onEnde={() => {
          setRunde(null);
          laden().catch(() => {});
        }}
      />
    );
  }

  if (aktiv) {
    return (
      <UebungView
        typ={aktiv}
        zurueck={lektion ? 'Lektion' : 'Lernpfad'}
        onEnde={() => {
          setAktiv(null);
          laden().catch(() => {});
        }}
      />
    );
  }

  if (einstufung) {
    return (
      <EinstufungView
        onEnde={() => {
          setEinstufung(false);
          laden().catch(() => {});
        }}
      />
    );
  }

  const offeneLektion = lektion ? lektionFuer(lektion) : undefined;
  if (offeneLektion) {
    return <LektionView lektion={offeneLektion} onUebung={setAktiv} onPraxis={setRunde} onZurueck={() => setLektion(null)} />;
  }

  const quiz = quizErgebnisse();
  const stand = (lektionen: typeof LEKTIONEN) => {
    const gelesen = lektionen.filter((l) => istErledigt(`lektion:${l.modul}`)).length;
    const geschafft = lektionen.filter((l) => bestanden(quiz[l.modul])).length;
    return { gelesen, geschafft, anteil: lektionen.length ? (gelesen + geschafft) / (2 * lektionen.length) : 0, von: lektionen.length };
  };
  const gesamt = stand(LEKTIONEN);

  return (
    <div className="lernen">
      <section className="gesamtfortschritt">
        <div className="gesamtfortschritt-kopf">
          <strong>Dein Fortschritt im Lernpfad</strong>
          <span className="gesamtfortschritt-zahl">{Math.round(gesamt.anteil * 100)} %</span>
        </div>
        <div className="balken gross" role="progressbar" aria-label="Fortschritt im Lernpfad" aria-valuenow={Math.round(gesamt.anteil * 100)} aria-valuemin={0} aria-valuemax={100}>
          <div style={{ width: `${gesamt.anteil * 100}%` }} />
        </div>
        <p className="meta">
          {gesamt.gelesen} von {gesamt.von} Lektionen durchgearbeitet · {gesamt.geschafft} Quiz bestanden
        </p>
      </section>
      <Wiederholung plaene={plaene} onStart={setRunde} />
      <div className="einstufung-hinweis">
        <div>
          <strong>Schon Vorkenntnisse?</strong>
          <p className="meta">
            Der Einstufungstest erkennt, was du schon kannst, und überspringt es.
            {letzteEinstufung() ? ` Zuletzt gemacht am ${letzteEinstufung()}.` : ''}
          </p>
        </div>
        <button className="secondary" onClick={() => setEinstufung(true)}>
          {letzteEinstufung() ? 'Test wiederholen' : 'Einstufungstest'}
        </button>
      </div>
      {STUFEN.map((stufe) => {
        const module = MODULE.filter((m) => m.stufe === stufe.nummer);
        const st = stand(LEKTIONEN.filter((l) => l.modul.startsWith(`s${stufe.nummer}-`) || module.some((m) => m.id === l.modul)));
        return (
          <section key={stufe.nummer} className={`stufe ${module.length ? '' : 'is-later'}`}>
            <h2>
              Stufe {stufe.nummer}: {stufe.titel}
            </h2>
            {st.von > 0 && (
              <div className="stufe-fortschritt">
                <div className="balken" role="progressbar" aria-label={`Fortschritt in Stufe ${stufe.nummer}`} aria-valuenow={Math.round(st.anteil * 100)} aria-valuemin={0} aria-valuemax={100}>
                  <div style={{ width: `${st.anteil * 100}%` }} />
                </div>
                <span className="meta">
                  {st.gelesen}/{st.von} Lektionen · {st.geschafft}/{st.von} Quiz
                </span>
              </div>
            )}
            <p className="meta">
              Abschlussprojekt: {stufe.abschluss}
              {lektionFuer(`s${stufe.nummer}-abschluss`) && (
                <>
                  {' '}
                  <button className="secondary small" onClick={() => setLektion(`s${stufe.nummer}-abschluss`)}>
                    Zum Abschlussprojekt{istErledigt(`lektion:s${stufe.nummer}-abschluss`) ? ' ✓' : ''}
                  </button>
                </>
              )}
            </p>
            {module.length > 0 ? (
              <ul className="modul-liste">
                {module.map((m) => {
                  const f = fortschritt.get(m.id);
                  const status = f?.status ?? 'offen';
                  const sicherheit = Math.round((f?.sicherheit ?? 0) * 100);
                  return (
                    <li key={m.id} className={`modul status-${status}`}>
                      <div className="modul-text">
                        <strong>{m.titel}</strong>
                        <p className="meta">{m.ziel}</p>
                        <div className="modul-uebungen">
                          {lektionFuer(m.id) && (
                            <button className="small" onClick={() => setLektion(m.id)}>
                              📖 Lektion{istErledigt(`lektion:${m.id}`) ? ' ✓' : ''}
                            </button>
                          )}
                          {quiz[m.id] && (
                            <span className={`quiz-marke ${bestanden(quiz[m.id]) ? 'ok' : ''}`} title="Bestes Quiz-Ergebnis">
                              Quiz {quiz[m.id].beste}/{quiz[m.id].von}
                            </span>
                          )}
                          {UEBUNGEN.filter((u) => u.modul === m.id).map((u) => (
                            <button key={u.typ} className="secondary small" onClick={() => setAktiv(u.typ)}>
                              {u.hoeren ? '🎧 ' : '✎ '}
                              {u.titel}
                            </button>
                          ))}
                        </div>
                      </div>
                      <div className="modul-fortschritt">
                        <div className="balken" role="progressbar" aria-valuenow={sicherheit} aria-valuemin={0} aria-valuemax={100}>
                          <div style={{ width: `${sicherheit}%` }} />
                        </div>
                        <span className="meta">{STATUS_TEXT[status]}</span>
                      </div>
                    </li>
                  );
                })}
              </ul>
            ) : (
              <p className="meta">Folgt in einem späteren Meilenstein.</p>
            )}
          </section>
        );
      })}
      <p className="meta">
        Jede Runde hat 10 Aufgaben. Die Balken zeigen, wie sicher du bei den letzten 20 Aufgaben warst; ab 15 Aufgaben mit
        85 % gilt ein Modul als sicher. Je sicherer du wirst, desto schwieriger werden die Aufgaben.
      </p>

      <section className="sicherung">
        <h2>Daten sichern und abgleichen</h2>
        <SyncPanel />
        <h3>Sicherungsdatei</h3>
        <p>
          Ohne Abgleich liegen deine Stücke und dein Fortschritt nur in diesem Browser. Mit einer Sicherungsdatei bringst du
          sie von Hand auf ein anderes Gerät oder schützt sie vor Verlust. Beim Einlesen wird zusammengeführt: Neuere Stände
          gewinnen, gelesene Lektionen und bestandene Quiz bleiben erhalten.
        </p>
        {dauerhaft === false && (
          <p className="notice">
            Der Browser kann die Daten bei Platzmangel löschen. Auf dem iPad hilft es, die App über „Zum Home-Bildschirm“ zu
            installieren, und ab und zu eine Sicherung zu speichern.
          </p>
        )}
        <div className="json-actions">
          <button onClick={exportieren}>Sicherung speichern</button>
          <button className="secondary" onClick={() => fileRef.current?.click()}>
            Sicherung einlesen …
          </button>
          <input
            ref={fileRef}
            type="file"
            accept="application/json,.json"
            hidden
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) importieren(f);
              e.target.value = '';
            }}
          />
        </div>
        {meldung && <p className="notice">{meldung}</p>}
      </section>
    </div>
  );
}

const titelVon = (typ: UebungTyp) => UEBUNGEN.find((u) => u.typ === typ)?.titel ?? typ;

/** Die tägliche Wiederholungsrunde mit den fälligen und den schwächsten Themen */
function Wiederholung({ plaene, onStart }: { plaene: Plan[]; onStart: (r: UebungTyp[]) => void }) {
  if (!plaene.length) return null;
  const jetzt = faellige(plaene);
  const schwach = [...plaene].sort((a, b) => schwaeche(b) - schwaeche(a)).filter((p) => p.quote < 0.85).slice(0, 3);
  const naechste = [...plaene].sort((a, b) => a.faellig - b.faellig)[0];
  const inTagen = naechste ? tagVon(naechste.faellig) - tagVon(Date.now()) : 0;
  return (
    <section className="wiederholung">
      <div>
        <strong>Wiederholung heute</strong>
        {jetzt.length ? (
          <p className="meta">
            Fällig: {jetzt.map((p) => titelVon(p.typ)).join(', ')}. Etwa 15 Aufgaben, 10 bis 15 Minuten.
          </p>
        ) : (
          <p className="meta">
            Heute ist nichts fällig. Nächste Wiederholung {inTagen <= 1 ? 'morgen' : `in ${inTagen} Tagen`}.
          </p>
        )}
        {schwach.length > 0 && (
          <p className="meta">
            Kommt öfter dran: {schwach.map((p) => `${titelVon(p.typ)} (${Math.round(p.quote * 100)} %)`).join(', ')}
          </p>
        )}
      </div>
      {jetzt.length > 0 ? (
        <button onClick={() => onStart(tagesrunde(jetzt))}>Wiederholung starten</button>
      ) : (
        schwach.length > 0 && (
          <button className="secondary" onClick={() => onStart(tagesrunde(schwach, 10))}>
            Schwache Themen üben
          </button>
        )
      )}
    </section>
  );
}
