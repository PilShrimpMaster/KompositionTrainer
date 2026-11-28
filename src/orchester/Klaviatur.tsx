import { germanNameWithOctave, spellMidi } from '../model/pitch';

export interface Band {
  von: number;
  bis: number;
  name: string;
}

interface Props {
  /** Klingender Umfang und gute Lage (MIDI) */
  umfang: [number, number];
  lage: [number, number];
  /** Register als beschriftete Bänder über den Tasten */
  register?: Band[];
  /** Ausschnitt der Klaviatur */
  von?: number;
  bis?: number;
  onTon?: (midi: number) => void;
  /** Zuletzt gespielter Ton, wird hervorgehoben */
  aktiv?: number | null;
}

const SCHWARZ = new Set([1, 3, 6, 8, 10]);
const istSchwarz = (m: number) => SCHWARZ.has(((m % 12) + 12) % 12);

/**
 * Klaviatur mit dem Umfang eines Instruments: Die gute Lage ist dunkel hinterlegt, der übrige
 * Umfang hell, Tasten außerhalb sind blass. Ein Tipp auf eine Taste spielt den Ton.
 */
export function Klaviatur({ umfang, lage, register = [], von = 21, bis = 108, onTon, aktiv }: Props) {
  // Ränder auf weiße Tasten legen
  const lo = istSchwarz(von) ? von - 1 : von;
  const hi = istSchwarz(bis) ? bis + 1 : bis;
  const weisse: number[] = [];
  for (let m = lo; m <= hi; m++) if (!istSchwarz(m)) weisse.push(m);
  const W = 14;
  const breite = weisse.length * W;
  const xWeiss = new Map(weisse.map((m, i) => [m, i * W]));
  const x = (m: number) => (istSchwarz(m) ? xWeiss.get(m - 1)! + W * 0.68 : xWeiss.get(m)!);
  const keyW = (m: number) => (istSchwarz(m) ? W * 0.64 : W);
  const links = (m: number) => x(Math.max(lo, m));
  const rechts = (m: number) => x(Math.min(hi, m)) + keyW(Math.min(hi, m));
  const regH = register.length ? 22 : 0;
  const bandY = regH;
  const tastY = bandY + 14;
  const tastH = 70;
  const drin = (m: number) => m >= umfang[0] && m <= umfang[1];
  const name = (m: number) => germanNameWithOctave(spellMidi(m, 0));

  return (
    <svg className="klaviatur" viewBox={`0 0 ${breite} ${tastY + tastH + 16}`} role="group" aria-label="Umfang auf der Klaviatur">
      {register.map((r, i) => (
        <g key={r.name + i}>
          <rect x={links(r.von)} y={1} width={Math.max(2, rechts(r.bis) - links(r.von))} height={regH - 4} rx={4} className={`klav-register r${i % 4}`} />
          <text x={(links(r.von) + rechts(r.bis)) / 2} y={regH - 8} textAnchor="middle" className="klav-register-text">
            {r.name}
          </text>
        </g>
      ))}
      <rect x={links(umfang[0])} y={bandY} width={rechts(umfang[1]) - links(umfang[0])} height={10} rx={3} className="klav-umfang" />
      <rect x={links(lage[0])} y={bandY} width={rechts(lage[1]) - links(lage[0])} height={10} rx={3} className="klav-lage" />
      {weisse.map((m) => (
        <rect
          key={m}
          x={x(m)}
          y={tastY}
          width={W - 1}
          height={tastH}
          rx={2}
          className={`klav-weiss ${drin(m) ? 'is-drin' : ''} ${aktiv === m ? 'is-aktiv' : ''}`}
          onClick={() => drin(m) && onTon?.(m)}
        >
          <title>{name(m)}</title>
        </rect>
      ))}
      {Array.from({ length: hi - lo + 1 }, (_, k) => lo + k)
        .filter(istSchwarz)
        .map((m) => (
          <rect
            key={m}
            x={x(m)}
            y={tastY}
            width={keyW(m)}
            height={tastH * 0.62}
            rx={2}
            className={`klav-schwarz ${drin(m) ? 'is-drin' : ''} ${aktiv === m ? 'is-aktiv' : ''}`}
            onClick={() => drin(m) && onTon?.(m)}
          >
            <title>{name(m)}</title>
          </rect>
        ))}
      {weisse
        .filter((m) => m % 12 === 0)
        .map((m) => (
          <text key={m} x={x(m) + W / 2} y={tastY + tastH + 12} textAnchor="middle" className="klav-c">
            {name(m)}
          </text>
        ))}
    </svg>
  );
}
