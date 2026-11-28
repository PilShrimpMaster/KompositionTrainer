import { spieleKlaenge, spieleSchlag } from '../audio/player';
import { instrument } from '../model/instrumente';
import { useNavigation } from '../navigation';
import { atlasEintrag } from './atlas';
import { LABOR_VORLAGEN } from './labor';
import { phraseZuToenen } from './phrase';

interface Props {
  titel?: string;
  text?: string;
  atlas: string[];
  labor?: string;
}

/** Karte in einer Lektion: Instrumente anhören und im Atlas öffnen, eine Labor-Vorlage ausprobieren */
export function OrchesterBeispiel({ titel, text, atlas, labor }: Props) {
  const nav = useNavigation();
  const vorlage = LABOR_VORLAGEN.find((v) => v.id === labor);
  return (
    <div className="aufgabe-karte orchester-beispiel">
      <strong>{titel ?? (vorlage ? `Im Orchesterlabor: ${vorlage.name}` : 'Im Instrumentenatlas')}</strong>
      {text && <p>{text}</p>}
      {vorlage && !text && <p>{vorlage.text}</p>}
      {atlas.length > 0 && (
        <div className="orchester-beispiel-liste">
          {atlas.map((id) => {
            const e = atlasEintrag(id)!;
            const i = e.instrument ? instrument(e.instrument) : undefined;
            const name = i?.name ?? e.name!;
            return (
              <span key={id} className="orchester-beispiel-instrument">
                {(e.phrase || e.schlag) && (
                  <button
                    className="secondary small"
                    aria-label={`${name} anhören`}
                    onClick={() => (e.schlag ? spieleSchlag(e.schlag) : spieleKlaenge(phraseZuToenen(e.phrase!, i?.klang), 92)).catch(() => {})}
                  >
                    ▶
                  </button>
                )}
                <button className="link" onClick={() => nav.oeffneAtlas(id)}>
                  {name}
                </button>
              </span>
            );
          })}
        </div>
      )}
      {vorlage && (
        <div className="json-actions">
          <button className="secondary" onClick={() => nav.oeffneLabor(vorlage.id)}>
            Im Orchesterlabor öffnen
          </button>
        </div>
      )}
    </div>
  );
}
