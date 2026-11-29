import { useEffect, useState } from 'react';
import { abgleichen, aufStatus, istVerbunden, syncStatus, TOKEN_LINK, trennen, verbinden, type SyncStatus } from './sync';

const uhrzeit = (t: number) =>
  new Date(t).toLocaleString('de-DE', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' });

/** Einstellungen für den automatischen Abgleich zwischen iPad und PC */
export function SyncPanel() {
  const [status, setStatus] = useState<SyncStatus>(syncStatus);
  const [verbunden, setVerbunden] = useState(istVerbunden);
  const [token, setToken] = useState('');
  const [arbeitet, setArbeitet] = useState(false);

  useEffect(
    () =>
      aufStatus((s) => {
        setStatus(s);
        setVerbunden(istVerbunden());
      }),
    [],
  );

  async function los(f: () => Promise<unknown>) {
    setArbeitet(true);
    try {
      await f();
    } catch {
      /* Meldung steht im Status */
    } finally {
      setArbeitet(false);
      setVerbunden(istVerbunden());
    }
  }

  return (
    <div className="sync">
      <h3>Geräte automatisch abgleichen</h3>
      {verbunden ? (
        <>
          <p>
            {status.zustand === 'laeuft'
              ? 'Abgleich läuft …'
              : status.zustand === 'fehler'
                ? 'Der letzte Abgleich hat nicht geklappt.'
                : 'Der Abgleich ist eingeschaltet.'}{' '}
            {status.zuletzt && status.zustand !== 'laeuft' && <span className="meta">Zuletzt abgeglichen: {uhrzeit(status.zuletzt)}</span>}
          </p>
          <p className="meta">
            Beim Öffnen der App, beim Wechsel zurück zur App, beim Verlassen und alle drei Minuten holt die App den Stand
            deiner anderen Geräte und schickt ihren eigenen mit. Lektionen, Quiz, Übungsergebnisse, Stücke, Werke und Beats
            werden zusammengeführt, nichts Erreichtes geht verloren.
          </p>
          <div className="json-actions">
            <button disabled={arbeitet} onClick={() => los(abgleichen)}>
              Jetzt abgleichen
            </button>
            <button className="secondary" disabled={arbeitet} onClick={() => trennen()}>
              Abgleich ausschalten
            </button>
          </div>
        </>
      ) : (
        <>
          <p>
            Damit iPad und PC denselben Stand haben, legt die App ihn in einem privaten Gist in deinem GitHub-Konto ab. Das
            richtest du auf jedem Gerät einmal ein:
          </p>
          <ol>
            <li>
              <a href={TOKEN_LINK} target="_blank" rel="noreferrer">
                GitHub-Schlüssel erstellen
              </a>{' '}
              (öffnet GitHub mit den richtigen Einstellungen). Als „Expiration“ am besten „No expiration“ wählen, nur der
              Haken bei „gist“ ist nötig. Dann unten auf „Generate token“ tippen und den Schlüssel (beginnt mit „ghp_“)
              kopieren.
            </li>
            <li>Den Schlüssel hier einfügen und „Verbinden“ tippen.</li>
            <li>
              Auf dem anderen Gerät genauso: entweder denselben Schlüssel eintragen oder dort einen zweiten erstellen. Die App
              findet den gemeinsamen Stand von selbst.
            </li>
          </ol>
          <form
            className="ki-schluessel"
            onSubmit={(e) => {
              e.preventDefault();
              const t = token;
              los(async () => {
                await verbinden(t);
                setToken('');
              });
            }}
          >
            <input
              type="password"
              autoComplete="off"
              placeholder="ghp_…"
              value={token}
              onChange={(e) => setToken(e.target.value)}
              aria-label="GitHub-Schlüssel"
            />
            <button type="submit" disabled={!token.trim() || arbeitet}>
              {arbeitet ? 'Verbinde …' : 'Verbinden'}
            </button>
          </form>
          <p className="meta">
            Der Schlüssel bleibt nur in diesem Browser und geht nur an GitHub. Er darf ausschließlich Gists lesen und
            schreiben, nicht an deinen Repositorys etwas ändern.
          </p>
        </>
      )}
      {status.zustand === 'fehler' && status.meldung && <p className="notice">{status.meldung}</p>}
    </div>
  );
}
