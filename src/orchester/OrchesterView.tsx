import { AtlasView } from './AtlasView';
import { LaborView } from './LaborView';

export type OrchesterWerkzeug = 'atlas' | 'labor';

interface Props {
  werkzeug: OrchesterWerkzeug;
  onWerkzeug: (w: OrchesterWerkzeug) => void;
  atlasId: string | null;
  onAtlasId: (id: string | null) => void;
}

/** Orchesterbereich: Instrumentenatlas und Orchesterlabor */
export function OrchesterView({ werkzeug, onWerkzeug, atlasId, onAtlasId }: Props) {
  return (
    <div className="orchester">
      <div className="produzieren-kopf">
        <div className="segment" role="tablist" aria-label="Werkzeug">
          <button role="tab" aria-selected={werkzeug === 'atlas'} className={werkzeug === 'atlas' ? '' : 'secondary'} onClick={() => onWerkzeug('atlas')}>
            Instrumentenatlas
          </button>
          <button role="tab" aria-selected={werkzeug === 'labor'} className={werkzeug === 'labor' ? '' : 'secondary'} onClick={() => onWerkzeug('labor')}>
            Orchesterlabor
          </button>
        </div>
        <p className="meta">
          {werkzeug === 'atlas'
            ? 'Alle Instrumente des großen Orchesters: Umfang zum Anhören, Register, Spieltechniken, Schreibtipps und Hörbeispiele.'
            : 'Verteile einen Akkord auf das Orchester, hör ihn dir an und lies, was gut klingt und was nicht.'}
        </p>
      </div>
      {werkzeug === 'atlas' ? <AtlasView auswahl={atlasId} onAuswahl={onAtlasId} /> : <LaborView />}
    </div>
  );
}
