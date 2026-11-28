/** Vorhandene Samples je Klang (klingende Tonhöhe), erzeugt aus VSCO 2 Community Edition (CC0) */
export const KLANG_SAMPLES: Record<string, string[]> = {
  violine: ['G3', 'C4', 'E4', 'A4', 'C5', 'E5', 'A5', 'C6', 'E6', 'A6'],
  viola: ['C3', 'E3', 'G3', 'B3', 'D4', 'F4', 'A4', 'C5', 'E5', 'G5'],
  violoncello: ['C2', 'E2', 'G2', 'B2', 'D3', 'F3', 'A3', 'C4', 'E4', 'G4', 'B4', 'D5'],
  kontrabass: ['G1', 'A#1', 'C2', 'D2', 'E2', 'F#2', 'A2', 'C#3', 'E3', 'G#3', 'B3'],
  floete: ['C4', 'E4', 'A4', 'C5', 'E5', 'A5', 'C6', 'E6', 'A6', 'C7'],
  oboe: ['A#3', 'D4', 'F4', 'A#4', 'D5', 'F5', 'A#5', 'D6', 'F6'],
  klarinette: ['D3', 'F3', 'A#3', 'D4', 'F4', 'A#4', 'D5', 'F5', 'A#5', 'D6'],
  fagott: ['A#1', 'C#2', 'F2', 'A#2', 'C3', 'G3', 'C4', 'D#4', 'G#4', 'C5'],
  horn: ['C2', 'D#2', 'G2', 'A#2', 'D3', 'F3', 'A3', 'C4'],
  trompete: ['F3', 'A3', 'C4', 'D#4', 'G4', 'A#4', 'D5', 'F5', 'A5', 'C6'],
  posaune: ['A#1', 'C#2', 'D#2', 'F2', 'A#2', 'D3', 'F3', 'C4', 'D#4', 'F4'],
  tuba: ['A#1', 'D#2', 'F2', 'A#2', 'D3', 'F3'],
  piccolo: ['G5', 'C6', 'G6', 'C7', 'G7'],
  harfe: ['E1', 'B1', 'D2', 'A2', 'E3', 'G3', 'D4', 'A4', 'E5', 'G5', 'D6', 'A6', 'B6', 'F7'],
  pauken: ['F#2', 'A#2', 'C#3', 'E3', 'F#3'],
  glockenspiel: ['G5', 'C6', 'G6', 'C7', 'G7', 'C8'],
  xylophon: ['G4', 'C5', 'G5', 'C6', 'G6', 'C7', 'G7', 'C8'],
  roehrenglocken: ['C4', 'G4', 'C5', 'F5'],
  // Spieltechniken (für den Instrumentenatlas und Lektionen)
  'violine-pizz': ['G3', 'B3', 'F#4', 'C5', 'G5', 'D6'],
  'violine-trem': ['G3', 'B3', 'F#4', 'C5', 'G5', 'D6'],
  'violine-spic': ['G3', 'B3', 'F#4', 'C5', 'G5', 'D6'],
  'violoncello-pizz': ['C2', 'G2', 'F3', 'C4', 'B4', 'F5'],
  'violoncello-trem': ['C2', 'B2', 'F3', 'C4', 'G4', 'F5'],
  'horn-gestopft': ['A#2', 'F3', 'C4', 'G#4', 'A#4', 'F5'],
  'trompete-daempfer': ['A#3', 'C4', 'G4', 'A#4', 'F5', 'A5'],
  'pauken-wirbel': ['F#2', 'A#2', 'C#3', 'E3', 'F#3'],
};

/** Ungestimmtes Schlagwerk: je ein Klang (Datei in samples/instrumente/schlagwerk) */
export const SCHLAGWERK_KLAENGE = ['grosse-trommel', 'kleine-trommel', 'kleine-trommel-wirbel', 'becken', 'becken-wirbel', 'triangel', 'tamtam', 'tamburin'] as const;
export type SchlagwerkKlang = (typeof SCHLAGWERK_KLAENGE)[number];
