import type { SchlagwerkKlang } from '../audio/klangSamples';

/**
 * Instrumentenatlas: was man wissen muss, um für ein Instrument zu schreiben und es im
 * großen Orchester einzusetzen. Tonhöhen in der Kurzschrift sind klingend notiert
 * (englische Buchstaben, B = H).
 */

export type Gruppe = 'holz' | 'blech' | 'schlagwerk' | 'harfe-tasten' | 'streicher';

export const GRUPPEN: { id: Gruppe; name: string; text: string }[] = [
  { id: 'holz', name: 'Holzbläser', text: 'Farbe und Bewegung: Soli, Linien, Liegetöne. Meist paarweise besetzt (2 Flöten, 2 Oboen …), dazu Nebeninstrumente.' },
  { id: 'blech', name: 'Blechbläser', text: 'Kraft, Glanz und Feierlichkeit. Das lauteste Register des Orchesters, sparsam und für Höhepunkte einsetzen.' },
  { id: 'schlagwerk', name: 'Pauken und Schlagwerk', text: 'Rhythmus, Akzente und Farbe. Die Pauken gehören seit dem Barock dazu, das übrige Schlagwerk wächst seit Berlioz.' },
  { id: 'harfe-tasten', name: 'Harfe und Tasten', text: 'Glanz, Arpeggien und Zauber: Harfe, Celesta und Klavier färben den Orchesterklang.' },
  { id: 'streicher', name: 'Streicher', text: 'Das Fundament des Orchesters, in fünf Stimmen geteilt und vielfach besetzt. Sie können fast alles und ermüden nicht.' },
];

export interface Register {
  /** Klingender Bereich als MIDI-Nummern */
  von: number;
  bis: number;
  name: string;
  text: string;
  /** Kurze Phrase zum Anhören (klingend) */
  phrase?: string;
}

export interface Technik {
  name: string;
  text: string;
  /** Eigener Klang für die Technik (Sample-Ordner), sonst der normale Klang */
  klang?: string;
  /** Phrase zum Anhören (klingend) */
  phrase?: string;
  /** Ungestimmtes Schlagwerk */
  schlag?: SchlagwerkKlang;
  /** Notation im Notenbild, z. B. „pizz.“, „con sord.“ */
  notation?: string;
}

export interface AtlasEintrag {
  id: string;
  gruppe: Gruppe;
  /** Instrument aus dem Instrumentenmodell (Umfang, Transposition, Klang); fehlt bei ungestimmtem Schlagwerk */
  instrument?: string;
  /** Name und Kürzel, falls kein Instrument im Modell */
  name?: string;
  kurz?: string;
  /** Klang zum Anhören bei ungestimmtem Schlagwerk */
  schlag?: SchlagwerkKlang;
  /** Typische Besetzung im großen Orchester */
  besetzung: string;
  rolle: string;
  register: Register[];
  schreiben: string[];
  techniken: Technik[];
  hoertipps: string[];
  /** Typische Phrase zum Anhören (klingend) */
  phrase?: string;
  /** Eintrag im Lexikon */
  lexikon?: string;
}

export const ATLAS: AtlasEintrag[] = [
  // ───────────── Holzbläser ─────────────
  {
    id: 'piccolo',
    gruppe: 'holz',
    instrument: 'piccolo',
    besetzung: 'Meist eine, gespielt von der 2. oder 3. Flöte; seit Beethovens 5. Sinfonie im Finale dabei.',
    rolle: 'Die Spitze des Orchesters: verdoppelt die Melodie eine Oktave über der Flöte oder Violine und lässt das Tutti glänzen. Allein ist sie militärisch, verspielt oder vogelhaft.',
    register: [
      { von: 74, bis: 81, name: 'Tiefe', text: 'Schwach und hauchig, im Tutti nicht zu hören. Dort lieber die große Flöte nehmen.', phrase: 'D5:4 E5 F#5 G5' },
      { von: 82, bis: 96, name: 'Mitte', text: 'Hell, pfeifend und beweglich; die beste Lage für Melodien und Triller.', phrase: 'G5:8 A5 B5 C6 D6:4 B5' },
      { von: 97, bis: 108, name: 'Höhe', text: 'Schneidend und durchdringend, im Fortissimo über dem ganzen Orchester. Im Piano kaum spielbar.', phrase: 'C7:8 D7 E7 G7:4' },
    ],
    schreiben: [
      'Notiere eine Oktave tiefer, als sie klingt; sonst bräuchte man viele Hilfslinien.',
      'Ideal als Oktavverdopplung der Melodie im Tutti; allein nur kurze, helle Einwürfe.',
      'Leise hohe Töne sind schwer: Ein zartes Pianissimo ganz oben passt besser zur Flöte oder zu Violinen-Flageoletts.',
      'Lass sie Pausen machen: Der Klang ermüdet die Ohren schnell.',
    ],
    techniken: [
      { name: 'Staccato', text: 'Kurz und spitz, wie ein Vogel oder eine Militärpfeife.', phrase: 'G6:16 G6 G6 G6 D7:8 B6' },
      { name: 'Triller', text: 'Sehr leicht und glitzernd; typisch für Marsch- und Tanzmusik.' },
    ],
    hoertipps: ['Beethoven: 5. Sinfonie, Finale', 'Tschaikowsky: 4. Sinfonie, 3. Satz (Pizzicato-Scherzo)', 'Sousa: „The Stars and Stripes Forever“, Piccolo-Solo', 'Schostakowitsch: 9. Sinfonie, 1. Satz'],
    phrase: 'G6:8 A6 B6 D7 G7:4 D7',
    lexikon: 'floete',
  },
  {
    id: 'floete',
    gruppe: 'holz',
    instrument: 'floete',
    besetzung: '2 Flöten (Klassik), 3 mit Piccolo (Romantik).',
    rolle: 'Die beweglichste Holzbläserin: Melodien, schnelle Läufe, Triller und Verzierungen über den Streichern. Verdoppelt oft die 1. Violine eine Oktave höher.',
    register: [
      { von: 60, bis: 69, name: 'Tiefe', text: 'Dunkel, hauchig und geheimnisvoll, aber leise. Nur über sehr dünner Begleitung hörbar (Debussy, „Prélude à l’après-midi d’un faune“).', phrase: 'C#5:4 C5 B4 A4:2' },
      { von: 70, bis: 84, name: 'Mitte', text: 'Weich, rund und flexibel; die Lage für gesangliche Melodien.', phrase: 'F5:4 G5 A5 C6' },
      { von: 85, bis: 96, name: 'Höhe', text: 'Hell, brillant und kräftig, setzt sich auch im Tutti durch.', phrase: 'A6:8 G6 F6 E6 D6:4 C6' },
    ],
    schreiben: [
      'Je tiefer, desto leiser: Eine tiefe Flötenmelodie braucht ausgedünnte Begleitung.',
      'Schnelle Läufe, Arpeggien und Triller sind leicht, auch Wiederholungen mit Doppelzunge.',
      'Lange Phrasen brauchen Atempausen; schreib Phrasen von zwei bis vier Takten.',
      'Flöte und Klarinette in Terzen oder Sexten sind ein klassischer, weicher Holzbläserklang.',
    ],
    techniken: [
      { name: 'Legato', text: 'Gebundene Melodie, weich und singend.', phrase: 'E5:4 G5 A5:2' },
      { name: 'Staccato und Doppelzunge', text: 'Kurze Töne bis zu schnellen Repetitionen; die Doppelzunge (tu-ku) erlaubt sehr schnelle Wiederholungen.', phrase: 'C6:16 C6 C6 C6 G5:8 G5' },
      { name: 'Flatterzunge', text: 'Ein gerolltes R beim Blasen: schwirrender, geräuschhafter Klang (Strauss, Mahler, Neue Musik).', notation: 'Flz.' },
    ],
    hoertipps: ['Debussy: „Prélude à l’après-midi d’un faune“ (Anfang, tiefe Flöte allein)', 'Gluck: „Reigen seliger Geister“ aus „Orfeo“', 'Dvořák: 9. Sinfonie, 1. Satz, zweites Thema', 'Ravel: „Daphnis et Chloé“, Pantomime'],
    phrase: 'D5:8 F5 A5 D6 C6:4 A5',
    lexikon: 'floete',
  },
  {
    id: 'oboe',
    gruppe: 'holz',
    instrument: 'oboe',
    besetzung: '2 Oboen, in der Romantik oft 3 mit Englischhorn.',
    rolle: 'Die Solistin mit dem markantesten Klang: klagend, pastoral oder schelmisch, und auch im vollen Orchester zu hören. Gibt das Stimm-A vor.',
    register: [
      { von: 58, bis: 64, name: 'Tiefe', text: 'Laut, rau und schwer leise zu spielen; die tiefsten Töne meiden, wenn es zart sein soll.', phrase: 'C4:4 D4 E4:2' },
      { von: 65, bis: 81, name: 'Mitte', text: 'Die schönste Lage: ausdrucksvoll, näselnd und singend.', phrase: 'A4:4 C5 B4 A4 E5:2' },
      { von: 82, bis: 91, name: 'Höhe', text: 'Dünner und gepresster, aber noch gut zu hören; nicht zu lange oben bleiben.', phrase: 'C6:4 B5 A5:2' },
    ],
    schreiben: [
      'Gib der Oboe langsame, ausdrucksvolle Melodien; sie trägt Melancholie wie keine andere.',
      'Sie braucht wenig Luft, aber der Druck staut sich: Plane Pausen zum Ausatmen.',
      'Im Tutti verdoppelt sie gern die Violinen und gibt ihnen Kern und Schärfe.',
      'Schnelle Läufe gehen, klingen aber weniger leicht als auf Flöte oder Klarinette.',
    ],
    techniken: [
      { name: 'Kantilene', text: 'Weit gespannte, gebundene Melodie mit Vibrato.', phrase: 'E5:2 D5:4 C5 B4:2 A4' },
      { name: 'Staccato', text: 'Spitz und schelmisch, oft humorvoll (Prokofjew, „Peter und der Wolf“: die Ente).', phrase: 'A4:8 C5 E5 C5 A4:4' },
    ],
    hoertipps: ['Tschaikowsky: „Schwanensee“, Szene am See', 'Brahms: Violinkonzert, 2. Satz (Oboensolo zu Beginn)', 'Prokofjew: „Peter und der Wolf“ (Ente)', 'Beethoven: 5. Sinfonie, 1. Satz (Oboenkadenz)'],
    phrase: 'A4:4 E5:2 D5:8 C5 B4:4 A4:2.',
    lexikon: 'oboe',
  },
  {
    id: 'englischhorn',
    gruppe: 'holz',
    instrument: 'englischhorn',
    besetzung: 'Meist eines, gespielt von der 3. Oboe; vor allem in der Romantik.',
    rolle: 'Die Alt-Oboe: dunkel, wehmütig und einsam. Ein Englischhorn-Solo über leisen Streichern ist einer der ergreifendsten Orchesterklänge.',
    register: [
      { von: 52, bis: 60, name: 'Tiefe', text: 'Voll und dunkel, ein wunderbar trauriger Klang.', phrase: 'E3:4 G3 A3 C4:2' },
      { von: 61, bis: 74, name: 'Mitte', text: 'Die Solo-Lage: gesanglich, weich und klagend.', phrase: 'G4:4 E4 D4 C4 E4:2' },
      { von: 75, bis: 81, name: 'Höhe', text: 'Dünner; hier übernimmt besser die Oboe.' },
    ],
    schreiben: [
      'Notiere in F, eine Quinte höher als klingend, im Violinschlüssel.',
      'Gib ihm langsame, getragene Soli; es ist kein Instrument für Virtuosität.',
      'Über gedämpften Streichern oder Liegetönen entfaltet es sich am besten.',
    ],
    techniken: [{ name: 'Solo-Kantilene', text: 'Lange, ruhige Melodie im Piano, mit viel Raum.', phrase: 'E4:4 G4:8 A4 G4:2 E4:4 D4 C4:2' }],
    hoertipps: ['Dvořák: 9. Sinfonie „Aus der Neuen Welt“, 2. Satz (Largo)', 'Sibelius: „Der Schwan von Tuonela“', 'Wagner: „Tristan und Isolde“, 3. Akt (Hirtenweise)', 'Berlioz: „Symphonie fantastique“, 3. Satz'],
    phrase: 'E4:4 G4:8 G4 G4:2 E4:4 D4 C4:2',
    lexikon: 'oboe',
  },
  {
    id: 'klarinette',
    gruppe: 'holz',
    instrument: 'klarinette',
    besetzung: '2 Klarinetten (ab Mozart), in der Romantik 3 mit Bassklarinette und Es-Klarinette.',
    rolle: 'Das wandlungsfähigste Holzblasinstrument: vom fast unhörbaren Pianissimo bis zum strahlenden Forte, dunkel unten, hell oben. Begleitet, singt und verschmilzt mit allem.',
    register: [
      { von: 50, bis: 64, name: 'Chalumeau', text: 'Tief, dunkel und hohl; geheimnisvoll im Piano, grell im Forte.', phrase: 'D3:4 F3 A3 D4:2' },
      { von: 65, bis: 70, name: 'Kehltöne', text: 'Etwas matt und schwach; hier keine wichtigen Melodietöne betonen.' },
      { von: 71, bis: 84, name: 'Clarin', text: 'Hell, klar und singend: die Solo-Lage.', phrase: 'F4:4 A4 C5 F5:2' },
      { von: 85, bis: 94, name: 'Höhe', text: 'Strahlend bis schrill, im Forte durchdringend.' },
    ],
    schreiben: [
      'Notiere in B, einen Ganzton höher als klingend (oder in A, eine kleine Terz höher).',
      'Sie kann aus dem Nichts anschwellen und wieder verschwinden: ideal für Übergänge.',
      'Gebrochene Akkorde und Arpeggien über weite Lagen sind leicht (Alberti-Figuren, Begleitungen).',
      'Klarinetten in Terzen und Sexten sind ein warmer Begleitklang unter einer Melodie.',
    ],
    techniken: [
      { name: 'Anschwellen aus dem Nichts', text: 'Ein Ton beginnt unhörbar (niente) und wächst; kein anderer Bläser kann das so gut.', phrase: 'C5:1' },
      { name: 'Arpeggien', text: 'Schnelle gebrochene Akkorde über mehrere Register.', phrase: 'C4:16 E4 G4 C5 E5 G5 C6 G5 E5:4' },
      { name: 'Glissando', text: 'Gleiten von unten nach oben, berühmt aus Gershwins „Rhapsody in Blue“.' },
    ],
    hoertipps: ['Mozart: Klarinettenkonzert A-Dur, 2. Satz', 'Weber: „Der Freischütz“, Ouvertüre (tiefes Register)', 'Rachmaninow: 2. Sinfonie, 3. Satz', 'Gershwin: „Rhapsody in Blue“ (Anfang)'],
    phrase: 'F4:8 A4 C5 F5 E5:4 C5',
    lexikon: 'klarinette',
  },
  {
    id: 'bassklarinette',
    gruppe: 'holz',
    instrument: 'bassklarinette',
    besetzung: 'Eine, oft von der 3. Klarinette gespielt; seit Wagner und Liszt fester Bestandteil.',
    rolle: 'Ein samtiger, dunkler Bass für Holz und Streicher, im Piano fast unhörbar leise. Liefert Geheimnis und Tiefe ohne die Schwere des Fagotts.',
    register: [
      { von: 34, bis: 50, name: 'Tiefe', text: 'Sehr dunkel und weich, ein Brummen unter allem.', phrase: 'D2:4 F2 A2 D3:2' },
      { von: 51, bis: 65, name: 'Mitte', text: 'Warm und singend, eine schöne Solo-Lage.', phrase: 'F3:4 A3 C4 A3:2' },
      { von: 66, bis: 72, name: 'Höhe', text: 'Möglich, aber eng; hier übernimmt die Klarinette.' },
    ],
    schreiben: [
      'Notiere im Violinschlüssel in B, eine große None höher als klingend (französische Notation).',
      'Ideal als leiser Bass in zarten Holzbläser- oder Streichersätzen.',
      'Schöne Soli in der Mitte: düster, nachdenklich, manchmal komisch.',
    ],
    techniken: [{ name: 'Liegender Bass', text: 'Lange tiefe Töne im Pianissimo, die den Klang nach unten öffnen.', phrase: 'D2:1 Bb1:1' }],
    hoertipps: ['Tschaikowsky: „Nussknacker“, Tanz der Zuckerfee (mit Celesta)', 'Wagner: „Tristan und Isolde“, 2. Akt (Markes Klage)', 'Schostakowitsch: 5. Sinfonie, 1. Satz'],
    phrase: 'D2:4 F2 A2 D3 C3:2 A2',
    lexikon: 'klarinette',
  },
  {
    id: 'fagott',
    gruppe: 'holz',
    instrument: 'fagott',
    besetzung: '2 Fagotte, in der Romantik 3 mit Kontrafagott.',
    rolle: 'Der Bass der Holzbläser und ihr Tenor: verbindet Holz mit Streicherbass, singt in der Mitte und kann komisch, grotesk oder traurig klingen.',
    register: [
      { von: 34, bis: 47, name: 'Tiefe', text: 'Sonor und kräftig; ein guter Bass für Holzbläserakkorde.', phrase: 'C2:4 G2 C3:2' },
      { von: 48, bis: 62, name: 'Mitte', text: 'Weich, rund und oft humorvoll; die Solo-Lage.', phrase: 'G2:4 C3 E3 G3:2' },
      { von: 63, bis: 75, name: 'Höhe', text: 'Gepresst und klagend, ein besonderer Ausdruck (Strawinsky, „Sacre“).', phrase: 'C5:4 B4 A4 G4:2' },
    ],
    schreiben: [
      'Im Holzbläsersatz ist es der Bass; im Tutti verdoppelt es Violoncelli oder Hörner.',
      'Staccato-Figuren klingen komisch und keck (Dukas, „Der Zauberlehrling“).',
      'Schöne Gegenstimmen in der Tenorlage, z. B. unter einer Oboenmelodie.',
    ],
    techniken: [
      { name: 'Staccato', text: 'Hüpfend und humorvoll.', phrase: 'C3:8 r E3 r G3 r C4:4' },
      { name: 'Hohe Kantilene', text: 'Ganz oben klingt es fremd und fahl, ein unheimlicher Ausdruck.', phrase: 'C5:4 B4:8 G4 E4:4 A4:2' },
    ],
    hoertipps: ['Dukas: „Der Zauberlehrling“', 'Strawinsky: „Le sacre du printemps“ (Anfang)', 'Tschaikowsky: 6. Sinfonie, 1. Satz (Anfang)', 'Prokofjew: „Peter und der Wolf“ (Großvater)'],
    phrase: 'G2:8 C3 E3 G3 F3:4 D3',
    lexikon: 'fagott',
  },
  {
    id: 'kontrafagott',
    gruppe: 'holz',
    instrument: 'kontrafagott',
    besetzung: 'Eines, gespielt von der 3. Fagottistin; ab Beethovens 5. und 9. Sinfonie.',
    rolle: 'Der tiefste Holzbläser: gibt dem Bass im Tutti Gewicht und ein dunkles Schnarren. Solo grotesk und unheimlich.',
    register: [
      { von: 22, bis: 35, name: 'Tiefe', text: 'Ein tiefes Knurren, das man mehr spürt als hört.', phrase: 'C1:2 G1:2' },
      { von: 36, bis: 53, name: 'Mitte und Höhe', text: 'Deutlicher und beweglicher, aber immer schwerfällig.', phrase: 'C2:4 E2 G2 C3' },
    ],
    schreiben: [
      'Notiere eine Oktave höher, als es klingt, wie den Kontrabass.',
      'Am besten als Verdopplung des Kontrabasses oder als Fundament unter Blech und Holz.',
      'Schnelle Figuren klingen undeutlich; lange Töne und einfache Linien wählen.',
    ],
    techniken: [{ name: 'Bassfundament', text: 'Lange tiefe Töne unter dem Tutti.', phrase: 'C2:2 G1:2' }],
    hoertipps: ['Ravel: „Ma mère l’Oye“, Die Schöne und das Tier (das Tier)', 'Brahms: 1. Sinfonie, Anfang', 'Dukas: „Der Zauberlehrling“'],
    phrase: 'C2:4 E2 G2 C2',
    lexikon: 'fagott',
  },
  // ───────────── Blechbläser ─────────────
  {
    id: 'horn',
    gruppe: 'blech',
    instrument: 'horn',
    besetzung: '2 Hörner (Klassik), 4 in der Romantik, bis 8 bei Mahler und Strauss.',
    rolle: 'Der Klebstoff des Orchesters: weich genug für Holz und Streicher, kräftig genug fürs Blech. Liegetöne, Harmonie, schwärmerische Melodien und Jagdsignale.',
    register: [
      { von: 35, bis: 52, name: 'Tiefe', text: 'Dunkel und weich, schwer schnell zu spielen; die tiefen Töne liegen bei der 2. und 4. Hornistin.', phrase: 'C3:4 G2 C3:2' },
      { von: 53, bis: 72, name: 'Mitte', text: 'Die schönste Lage: rund, warm und singend.', phrase: 'C4:4 E4 G4 C5:2' },
      { von: 73, bis: 77, name: 'Höhe', text: 'Strahlend, aber riskant; Einsätze dort brauchen Vorbereitung (1. und 3. Horn).', phrase: 'F4:4 A4 C5 F5:2' },
    ],
    schreiben: [
      'Notiere in F, eine Quinte höher als klingend, im Violinschlüssel; tiefe Töne im Bassschlüssel.',
      'Vier Hörner sind zwei Paare: 1 und 3 spielen hoch, 2 und 4 tief. Ein Akkord aus vier Hörnern klingt geschlossen und warm.',
      'Hörner als Liegetöne in der Mitte binden einen Orchestersatz zusammen.',
      'Lange hohe Passagen ermüden den Ansatz: Pausen einplanen.',
      'Ein Horn klingt etwa halb so laut wie eine Trompete; im Forte braucht es zwei Hörner, um eine Trompete aufzuwiegen.',
    ],
    techniken: [
      { name: 'Offen', text: 'Der normale, runde Klang.', phrase: 'C4:4 E4 G4 C5:2' },
      { name: 'Gestopft oder gedämpft', text: 'Mit der Hand oder einem Dämpfer im Schallstück: leise fern und geheimnisvoll, im Forte scharf und metallisch.', klang: 'horn-gestopft', phrase: 'C4:4 F4 A#4 F4:2', notation: '+ (gestopft) bzw. con sord.' },
      { name: 'Schalltrichter auf', text: 'Die Spieler heben das Instrument: wilder, schmetternder Klang (Mahler).', notation: 'Schalltrichter auf' },
    ],
    hoertipps: ['Weber: „Der Freischütz“, Ouvertüre (Hörnerquartett)', 'Tschaikowsky: 5. Sinfonie, 2. Satz (Hornsolo)', 'Strauss: „Till Eulenspiegels lustige Streiche“ (Anfang)', 'Brahms: 1. Sinfonie, Finale (Alphornthema)', 'Wagner: „Siegfried“, Hornruf'],
    phrase: 'C4:4 F4 A4:8 G4 F4:4 C5:2',
    lexikon: 'horn',
  },
  {
    id: 'trompete',
    gruppe: 'blech',
    instrument: 'trompete',
    besetzung: '2 Trompeten (Klassik, meist mit Pauken), 3 bis 4 in der Romantik.',
    rolle: 'Glanz und Signal: Fanfaren, Höhepunkte und rhythmische Akzente. In der Klassik oft nur mit den Pauken auf Grundton und Quinte, seit der Romantik auch Melodieinstrument.',
    register: [
      { von: 52, bis: 59, name: 'Tiefe', text: 'Weich und etwas matt, selten verwendet.' },
      { von: 60, bis: 76, name: 'Mitte', text: 'Strahlend, kraftvoll und klar: Fanfaren- und Melodielage.', phrase: 'C4:8 C4 C4 E4 G4:2' },
      { von: 77, bis: 82, name: 'Höhe', text: 'Brillant und anstrengend; Spitzentöne nur kurz.', phrase: 'G4:4 C5 E5 F5:2' },
    ],
    schreiben: [
      'Notiere in B, einen Ganzton höher als klingend (in Partituren auch in C oder anderen Stimmungen).',
      'Im Forte ist sie das lauteste Melodieinstrument: Was sie spielt, ist die Hauptsache.',
      'Tonrepetitionen und punktierte Rhythmen (Fanfaren) liegen ihr besonders gut.',
      'Im Piano mit Dämpfer klingt sie fern und geheimnisvoll, auch für zarte Stellen.',
    ],
    techniken: [
      { name: 'Fanfare', text: 'Dreiklangsmelodie mit Tonwiederholungen und punktierten Rhythmen.', phrase: 'C4:8. C4:16 C4:8 E4 G4:4 E4' },
      { name: 'Dämpfer (Straight Mute)', text: 'Dünn, nasal und fern; im Forte scharf und stechend.', klang: 'trompete-daempfer', phrase: 'C4:4 G4 A#4 G4:2', notation: 'con sord.' },
    ],
    hoertipps: ['Mussorgsky/Ravel: „Bilder einer Ausstellung“, Promenade (Anfang)', 'Mahler: 5. Sinfonie, Anfang (Trompetensolo)', 'Strauss: „Also sprach Zarathustra“, Anfang', 'Copland: „Fanfare for the Common Man“'],
    phrase: 'C4:8. C4:16 G4:4 E4:8. C4:16 G4:2',
    lexikon: 'trompete',
  },
  {
    id: 'posaune',
    gruppe: 'blech',
    instrument: 'posaune',
    besetzung: '3 Posaunen (2 Tenor, 1 Bass), seit Beethovens 5. Sinfonie im Konzertorchester; vorher in Kirchen- und Opernmusik.',
    rolle: 'Feierlich, mächtig oder dunkel bedrohlich. Drei Posaunen sind ein eigener Chor: Choräle, Akkorde, gewaltige Unisono-Linien.',
    register: [
      { von: 40, bis: 52, name: 'Tiefe', text: 'Dunkel und mächtig, im Piano unheimlich.', phrase: 'E2:4 A2 C3 E3:2' },
      { von: 53, bis: 67, name: 'Mitte', text: 'Voll und edel; die Choral- und Melodielage.', phrase: 'F3:4 A3 C4 A3:2' },
      { von: 68, bis: 72, name: 'Höhe', text: 'Strahlend und angespannt; für Höhepunkte.' },
    ],
    schreiben: [
      'Drei Posaunen in enger Lage klingen wie ein Choral; mit der Tuba darunter entsteht ein vollständiger Blechbläsersatz.',
      'Der Zug braucht Zeit: Schnelle gebundene Wechsel zwischen weit entfernten Zugpositionen sind schwer.',
      'Im Piano sind Posaunen wunderbar weich, das wird oft vergessen.',
      'Ein Posaunenglissando ist ein Effekt, kein normales Mittel.',
    ],
    techniken: [
      { name: 'Choral', text: 'Langsame Akkorde, feierlich und weich.', phrase: 'C3:2 F3:2 E3:1' },
      { name: 'Glissando', text: 'Gleiten über den Zug, wild oder komisch (Bartók, Strawinsky).' },
    ],
    hoertipps: ['Mozart: Requiem, „Tuba mirum“ (Posaunensolo)', 'Brahms: 1. Sinfonie, Finale (Choral)', 'Wagner: „Tannhäuser“, Ouvertüre (Pilgerchor)', 'Berlioz: „Symphonie fantastique“, 4. Satz'],
    phrase: 'F3:2 A3:4 C4 B3:2 A3',
    lexikon: 'posaune',
  },
  {
    id: 'tuba',
    gruppe: 'blech',
    instrument: 'tuba',
    besetzung: 'Eine Tuba, seit der Romantik (Berlioz, Wagner).',
    rolle: 'Der Bass des Blechs: rund, tragend, fundamentgebend. Verdoppelt oft die Bassposaune oder die Kontrabässe.',
    register: [
      { von: 28, bis: 40, name: 'Tiefe', text: 'Ein mächtiges Fundament, braucht viel Luft.', phrase: 'F1:2 C2:2' },
      { von: 41, bis: 58, name: 'Mitte', text: 'Rund und singend; erstaunlich weich in Soli.', phrase: 'F2:4 A2 C3 F3:2' },
      { von: 59, bis: 65, name: 'Höhe', text: 'Möglich, klingt aber angestrengt.' },
    ],
    schreiben: [
      'Plane genug Pausen zum Atmen, besonders bei langen tiefen Tönen.',
      'Unter drei Posaunen ergibt sie den klassischen Blechbläserchor.',
      'Solo kann sie komisch oder schwerfällig wirken (Mussorgsky/Ravel: „Bydło“).',
    ],
    techniken: [{ name: 'Bassfundament', text: 'Grundtöne unter dem Tutti, oft mit Kontrabässen.', phrase: 'C2:2 G1:2 C2:1' }],
    hoertipps: ['Mussorgsky/Ravel: „Bilder einer Ausstellung“, „Bydło“', 'Wagner: „Die Meistersinger“, Vorspiel', 'Prokofjew: 5. Sinfonie'],
    phrase: 'F2:4 C2 F2 A2 C3:2',
    lexikon: 'tuba',
  },
  // ───────────── Pauken und Schlagwerk ─────────────
  {
    id: 'pauken',
    gruppe: 'schlagwerk',
    instrument: 'pauken',
    besetzung: 'Ein Paukist mit 2 Kesseln (Klassik) bis 4 oder 5 Kesseln (Romantik und Moderne).',
    rolle: 'Das wichtigste Schlaginstrument: Rhythmus und Akzent im Tutti, Spannung durch Wirbel, Bassfundament auf Grundton und Quinte. Seit dem Barock fest mit den Trompeten verbunden.',
    register: [
      { von: 38, bis: 45, name: 'Großer Kessel', text: 'Tief und dröhnend, die klassische Tonika oder Dominante.', phrase: 'D2:4 A2:4 D2:2' },
      { von: 46, bis: 57, name: 'Kleinere Kessel', text: 'Heller und klarer.', phrase: 'A2:4 D3 A2 D3' },
    ],
    schreiben: [
      'Jeder Kessel ist auf einen Ton gestimmt. Schreib zu Beginn, wie gestimmt wird (z. B. „Pauken in D und A“); Umstimmen braucht einige Takte Pause.',
      'Klassisch spielen die Pauken Grundton und Quinte der Tonart, meist zusammen mit den Trompeten.',
      'Ein Wirbel (tr oder Tremolo-Striche) hält einen Ton und kann anschwellen: ideal für Crescendos und Spannung.',
      'Im Piano ein geheimnisvolles Grollen, im Forte ein Donner. Sparsam einsetzen, dann wirkt jeder Schlag.',
    ],
    techniken: [
      { name: 'Schlag', text: 'Einzelne Akzente, oft auf schweren Zählzeiten.', phrase: 'D3:4 A2 D3 A2' },
      { name: 'Wirbel', text: 'Schnelle Schläge im Wechsel: ein gehaltener, anschwellender Ton.', klang: 'pauken-wirbel', phrase: 'F#2:1', notation: 'tr~~~' },
      { name: 'Gedämpft', text: 'Mit Tuch auf dem Fell: kurz und trocken, wie ein Trauermarsch.', notation: 'coperti' },
    ],
    hoertipps: ['Haydn: Sinfonie Nr. 103 „mit dem Paukenwirbel“, Anfang', 'Beethoven: 9. Sinfonie, 2. Satz (Pauken in Oktaven)', 'Strauss: „Also sprach Zarathustra“, Anfang', 'Holst: „Die Planeten“, Mars'],
    phrase: 'D3:4 A2 D3:8 D3 A2:4',
    lexikon: 'schlagwerk',
  },
  {
    id: 'grosse-trommel',
    gruppe: 'schlagwerk',
    name: 'Große Trommel',
    kurz: 'Gr. Tr.',
    schlag: 'grosse-trommel',
    besetzung: 'Ein Spieler aus der Schlagwerkgruppe.',
    rolle: 'Ein tiefer, unbestimmter Donner für Höhepunkte und Märsche, im Piano ein fernes Grollen.',
    register: [],
    schreiben: ['Notiert auf einer Linie oder im Bassschlüssel ohne bestimmte Tonhöhe.', 'Mit Becken zusammen der klassische Klang der „Janitscharenmusik“ (Mozart, Beethoven).', 'Ein einzelner Schlag am Höhepunkt wirkt stärker als ein durchgehender Rhythmus.'],
    techniken: [
      { name: 'Schlag', text: 'Ein tiefer, kräftiger Einzelschlag.', schlag: 'grosse-trommel' },
    ],
    hoertipps: ['Verdi: Requiem, „Dies irae“', 'Beethoven: 9. Sinfonie, Finale (Alla marcia)', 'Mahler: 6. Sinfonie'],
  },
  {
    id: 'kleine-trommel',
    gruppe: 'schlagwerk',
    name: 'Kleine Trommel',
    kurz: 'Kl. Tr.',
    schlag: 'kleine-trommel',
    besetzung: 'Ein Spieler aus der Schlagwerkgruppe.',
    rolle: 'Militärisch und rhythmisch: Marschrhythmen, Wirbel und scharfe Akzente.',
    register: [],
    schreiben: ['Notiert auf einer Linie; Wirbel mit drei Tremolostrichen.', 'Ein ostinater Rhythmus kann ein ganzes Stück tragen (Ravel, „Boléro“).'],
    techniken: [
      { name: 'Schlag', text: 'Scharf und hell mit schnarrenden Saiten.', schlag: 'kleine-trommel' },
      { name: 'Wirbel', text: 'Ein dichter, rauschender Klang für Spannung und Crescendo.', schlag: 'kleine-trommel-wirbel' },
    ],
    hoertipps: ['Ravel: „Boléro“', 'Schostakowitsch: 7. Sinfonie, 1. Satz', 'Nielsen: 5. Sinfonie'],
  },
  {
    id: 'becken',
    gruppe: 'schlagwerk',
    name: 'Becken',
    kurz: 'Beck.',
    schlag: 'becken',
    besetzung: 'Ein Spieler: Paarbecken (gegeneinander geschlagen) und hängendes Becken (mit Schlägeln).',
    rolle: 'Der Höhepunkt schlechthin: ein Beckenschlag krönt das Tutti. Das hängende Becken mit Wirbel lässt Spannung anschwellen.',
    register: [],
    schreiben: ['Ein Beckenschlag ist ein Ereignis: höchstens an wenigen Stellen eines Satzes.', 'Notiere „lasciar vibrare“ (l. v.), wenn es ausklingen soll, sonst wird abgedämpft.', 'Ein Wirbel auf dem hängenden Becken mit weichen Schlägeln ist ein wunderbares Crescendo in den Höhepunkt.'],
    techniken: [
      { name: 'Paarbecken', text: 'Zwei Becken gegeneinander: der große Schlag.', schlag: 'becken' },
      { name: 'Wirbel auf dem hängenden Becken', text: 'Weiche Schlägel, schnelles Crescendo.', schlag: 'becken-wirbel' },
    ],
    hoertipps: ['Tschaikowsky: 4. Sinfonie, Finale', 'Wagner: „Lohengrin“, Vorspiel (einziger Beckenschlag am Höhepunkt)', 'Dvořák: 9. Sinfonie, Finale (ein einziger leiser Beckenschlag)'],
  },
  {
    id: 'triangel',
    gruppe: 'schlagwerk',
    name: 'Triangel',
    kurz: 'Trgl.',
    schlag: 'triangel',
    besetzung: 'Ein Spieler aus der Schlagwerkgruppe.',
    rolle: 'Ein heller, silberner Glanz über dem Orchester; setzt sich trotz seiner Leisheit durch.',
    register: [],
    schreiben: ['Einzelne Schläge oder ein leiser Wirbel; ein bisschen Triangel reicht weit.', 'Passt zu tänzerischer und festlicher Musik (Liszt, Brahms).'],
    techniken: [{ name: 'Schlag', text: 'Hell und klingend.', schlag: 'triangel' }],
    hoertipps: ['Liszt: Klavierkonzert Nr. 1, 3. Satz („Triangelkonzert“)', 'Brahms: 4. Sinfonie, 3. Satz', 'Rimski-Korsakow: „Capriccio espagnol“'],
  },
  {
    id: 'tamtam',
    gruppe: 'schlagwerk',
    name: 'Tamtam',
    kurz: 'Tamt.',
    schlag: 'tamtam',
    besetzung: 'Ein großes Tamtam (Gong ohne bestimmte Tonhöhe).',
    rolle: 'Unheil, Tod und Feierlichkeit: ein lang anschwellender, dunkler Metallklang.',
    register: [],
    schreiben: ['Ein Schlag klingt viele Sekunden nach; danach Ruhe lassen.', 'Im Pianissimo mit weichem Schlägel ein unheimliches Rauschen.'],
    techniken: [{ name: 'Schlag', text: 'Lang und dunkel ausklingend.', schlag: 'tamtam' }],
    hoertipps: ['Tschaikowsky: 6. Sinfonie, 4. Satz (ein einziger leiser Schlag)', 'Mahler: 2. Sinfonie, Finale', 'Strawinsky: „Le sacre du printemps“'],
  },
  {
    id: 'tamburin',
    gruppe: 'schlagwerk',
    name: 'Tamburin',
    kurz: 'Tamb.',
    schlag: 'tamburin',
    besetzung: 'Ein Spieler aus der Schlagwerkgruppe.',
    rolle: 'Tanz, Fest und Folklore: Schellenrasseln für spanische, italienische und orientalische Farben.',
    register: [],
    schreiben: ['Rhythmen in Tanzmusik; Schütteln ergibt einen Wirbel.'],
    techniken: [{ name: 'Schlag', text: 'Fell und Schellen zusammen.', schlag: 'tamburin' }],
    hoertipps: ['Bizet: „Carmen“, Vorspiel und Danse bohémienne', 'Tschaikowsky: „Nussknacker“, Trepak', 'Rimski-Korsakow: „Scheherazade“'],
  },
  {
    id: 'glockenspiel',
    gruppe: 'schlagwerk',
    instrument: 'glockenspiel',
    besetzung: 'Ein Spieler aus der Schlagwerkgruppe.',
    rolle: 'Glitzer und Zauber: verdoppelt eine Melodie von Flöte oder Violine und lässt sie funkeln.',
    register: [{ von: 79, bis: 108, name: 'Gesamter Umfang', text: 'Hell und glockig, klingt zwei Oktaven höher als notiert.', phrase: 'G5:8 C6 E6 G6 C7:4' }],
    schreiben: ['Notiere zwei Oktaven tiefer, als es klingt.', 'Am schönsten als Verdopplung einer Melodie im Einklang oder in Oktaven mit Flöte, Piccolo oder Celesta.', 'Lange Töne klingen nach und verschwimmen; schnelle Läufe bleiben klar.'],
    techniken: [{ name: 'Melodieverdopplung', text: 'Einzelne Töne über der Melodie.', phrase: 'C7:4 E7 G7 E7' }],
    hoertipps: ['Mozart: „Die Zauberflöte“, Papageno (Glockenspiel)', 'Tschaikowsky: „Nussknacker“', 'Dukas: „Der Zauberlehrling“'],
    phrase: 'C7:8 D7 E7 G7 E7:4 C7',
    lexikon: 'schlagwerk',
  },
  {
    id: 'xylophon',
    gruppe: 'schlagwerk',
    instrument: 'xylophon',
    besetzung: 'Ein Spieler aus der Schlagwerkgruppe.',
    rolle: 'Trocken, hölzern und spitz: für schnelle, humorvolle oder gespenstische Figuren.',
    register: [{ von: 65, bis: 108, name: 'Gesamter Umfang', text: 'Klingt eine Oktave höher als notiert; kurz und ohne Nachklang.', phrase: 'C5:16 E5 G5 C6 E6:8 C6' }],
    schreiben: ['Notiere eine Oktave tiefer, als es klingt.', 'Schnelle Läufe, Repetitionen und Glissandi; lange Töne gibt es nur als Wirbel.'],
    techniken: [{ name: 'Repetitionen', text: 'Schnelle Tonwiederholungen, klappernd.', phrase: 'G5:16 G5 G5 G5 C6:8 C6' }],
    hoertipps: ['Saint-Saëns: „Danse macabre“ (Knochenklappern)', 'Saint-Saëns: „Karneval der Tiere“, Fossilien', 'Schostakowitsch: 5. Sinfonie'],
    phrase: 'C6:16 D6 E6 G6 C7:8 G6',
    lexikon: 'schlagwerk',
  },
  {
    id: 'roehrenglocken',
    gruppe: 'schlagwerk',
    instrument: 'roehrenglocken',
    besetzung: 'Ein Spieler aus der Schlagwerkgruppe.',
    rolle: 'Kirchenglocken im Orchester: feierlich, unheimlich oder festlich, mit langem Nachklang.',
    register: [{ von: 60, bis: 77, name: 'Gesamter Umfang', text: 'Klingt wie notiert, mit vielen Obertönen.', phrase: 'C5:2 G4:2 C4:1' }],
    schreiben: ['Einzelne Schläge mit Pausen dazwischen, damit der Klang ausschwingen kann.', 'Gut für Glockengeläut-Effekte (Berlioz, Tschaikowsky).'],
    techniken: [{ name: 'Geläut', text: 'Wenige Töne im Wechsel.', phrase: 'C5:2 G4 C5 G4' }],
    hoertipps: ['Berlioz: „Symphonie fantastique“, Finale', 'Tschaikowsky: Ouvertüre „1812“', 'Mahler: 2. Sinfonie, Finale'],
    phrase: 'C5:2 G4:2 F5:2 C5:2',
    lexikon: 'schlagwerk',
  },
  // ───────────── Harfe und Tasten ─────────────
  {
    id: 'harfe',
    gruppe: 'harfe-tasten',
    instrument: 'harfe',
    besetzung: 'Eine oder zwei Harfen, ab Berlioz in der Romantik regelmäßig.',
    rolle: 'Glanz, Arpeggien und Zauber: begleitet Melodien mit gebrochenen Akkorden, markiert Bässe und Akkorde im Tutti und schafft mit Glissandi und Flageoletts magische Farben.',
    register: [
      { von: 23, bis: 47, name: 'Tiefe', text: 'Dunkel und lang nachklingend, wie eine Glocke; gute Basstöne.', phrase: 'C2:2 G2:2' },
      { von: 48, bis: 79, name: 'Mitte', text: 'Rund, warm und voll; die beste Lage für Arpeggien und Akkorde.', phrase: 'C3:8 G3 C4 E4 G4 E4 C4 G3' },
      { von: 80, bis: 104, name: 'Höhe', text: 'Kurz, hell und glockig, wenig Nachklang.', phrase: 'C6:8 E6 G6 C7' },
    ],
    schreiben: [
      'Die Harfe ist diatonisch gestimmt: Sieben Pedale stellen jede Tonstufe auf b, ♮ oder #. Chromatik braucht Pedalwechsel und ist schwer, mehr als ein bis zwei Wechsel pro Takt vermeiden.',
      'Notiert wird auf zwei Systemen wie Klavier; gespielt mit vier Fingern je Hand (der kleine Finger bleibt frei).',
      'Arpeggien, gebrochene Akkorde und Glissandi liegen ihr am besten.',
      'Im Tutti wird sie leicht verdeckt: dort Akkordschläge im Forte oder Glissandi verwenden, in leisen Stellen Arpeggien.',
    ],
    techniken: [
      { name: 'Arpeggio', text: 'Gebrochener Akkord über mehrere Oktaven, die typische Harfenbegleitung.', phrase: 'C3:16 G3 C4 E4 G4 C5 E5 G5 C6:4' },
      { name: 'Glissando', text: 'Mit dem Finger über alle Saiten streichen; durch die Pedalstimmung erklingt eine Tonleiter oder ein Akkord.', phrase: 'C4:16 D4 E4 F4 G4 A4 B4 C5 D5 E5 F5 G5 A5 B5 C6:4' },
      { name: 'Flageolett', text: 'Die Saite in der Mitte berühren: ein zarter, glockiger Ton eine Oktave höher.', notation: 'o über der Note' },
      { name: 'Près de la table', text: 'Nahe am Resonanzboden gezupft: trocken und gitarrenartig.' },
    ],
    hoertipps: ['Tschaikowsky: „Nussknacker“, Blumenwalzer (Kadenz)', 'Berlioz: „Symphonie fantastique“, 2. Satz (Ball)', 'Debussy: „Prélude à l’après-midi d’un faune“', 'Smetana: „Vyšehrad“ aus „Mein Vaterland“ (Anfang)'],
    phrase: 'C3:8 G3 C4 E4 G4 C5 E5 G5',
    lexikon: 'harfe',
  },
  {
    id: 'celesta',
    gruppe: 'harfe-tasten',
    instrument: 'celesta',
    besetzung: 'Eine, gespielt von einer Pianistin; seit Tschaikowsky (1892).',
    rolle: 'Zart, märchenhaft und glitzernd: eine Melodie wie aus einer Spieluhr. Leiser und weicher als das Glockenspiel.',
    register: [{ von: 72, bis: 108, name: 'Gesamter Umfang', text: 'Klingt eine Oktave höher als notiert, zart und glockig. Im Trainer mit dem Glockenspielklang angedeutet.', phrase: 'E6:8 D#6 E6 C6 B5:4' }],
    schreiben: ['Notiere auf zwei Systemen, eine Oktave tiefer als klingend.', 'Nur über leiser Begleitung hörbar; im Tutti geht sie unter.', 'Akkorde und Melodien gleichermaßen möglich, wie auf dem Klavier.'],
    techniken: [{ name: 'Spieluhrmelodie', text: 'Eine einfache Melodie in hoher Lage.', phrase: 'G6:8 E6 F6 D6 E6:4 C6' }],
    hoertipps: ['Tschaikowsky: „Nussknacker“, Tanz der Zuckerfee', 'Bartók: Musik für Saiteninstrumente, Schlagzeug und Celesta', 'Holst: „Die Planeten“, Neptun', 'John Williams: „Harry Potter“, Hedwig’s Theme'],
    phrase: 'B5:8 E6 G6 F#6 E6:4 B6',
    lexikon: 'klavier',
  },
  // ───────────── Streicher ─────────────
  {
    id: 'violine',
    gruppe: 'streicher',
    instrument: 'violine',
    besetzung: '1. Violinen (10 bis 16 Spieler) und 2. Violinen (8 bis 14).',
    rolle: 'Die 1. Violinen tragen meist die Melodie, die 2. Violinen Begleitung, Mittelstimmen oder die Melodie in Terzen und Oktaven. Sie können alles: singen, laufen, flirren, zupfen.',
    register: [
      { von: 55, bis: 62, name: 'G-Saite', text: 'Dunkel, warm und intensiv; Melodien „sul G“ sind sehr ausdrucksvoll.', phrase: 'G3:4 B3 D4 G4:2' },
      { von: 63, bis: 76, name: 'D- und A-Saite', text: 'Ausgeglichen, singend und klar.', phrase: 'D4:4 F#4 A4 D5:2' },
      { von: 77, bis: 88, name: 'E-Saite', text: 'Strahlend und brillant; die Höhe des Orchesters.', phrase: 'E5:4 G5 B5 E6:2' },
      { von: 89, bis: 100, name: 'Höchste Lagen', text: 'Dünn und gläsern, im Tutti nur mit vielen Spielern; im Pianissimo ätherisch.', phrase: 'A6:2 G6:2' },
    ],
    schreiben: [
      'Divisi (geteilt) gibt Akkorde in einer Gruppe; mehr als drei Teilungen machen den Klang dünn.',
      'Doppelgriffe auf benachbarten Saiten sind möglich, Sexten und Terzen am leichtesten.',
      'Gib den 2. Violinen eigene Aufgaben (Gegenstimmen, Begleitfiguren), nicht nur Verdopplungen.',
      'Die Bogenrichtung und Bindebögen bestimmen die Phrasierung; ein Bogen trägt im Piano etwa 4 bis 8 Sekunden.',
    ],
    techniken: [
      { name: 'Arco legato', text: 'Gestrichen und gebunden: die singende Melodie.', phrase: 'D5:2 E5:4 F#5 A5:2 G5' },
      { name: 'Pizzicato', text: 'Gezupft: kurz, trocken und leicht, im Tutti ein federnder Bass oder Akzent.', klang: 'violine-pizz', phrase: 'G4:8 B4 D5 G5 D5 B4 G4:4', notation: 'pizz. … arco' },
      { name: 'Tremolo', text: 'Schnelles Hin und Her des Bogens: Flirren, Spannung und Sturm.', klang: 'violine-trem', phrase: 'F#4:2 C5:2', notation: 'Striche durch den Notenhals' },
      { name: 'Spiccato', text: 'Springender Bogen: kurz, leicht und tänzerisch.', klang: 'violine-spic', phrase: 'G4:16 B4 D5 G5 D5 B4 G4 D4' },
      { name: 'Con sordino', text: 'Mit Dämpfer auf dem Steg: leiser, verschleiert, fern.', notation: 'con sord. … senza sord.' },
      { name: 'Sul ponticello', text: 'Nahe am Steg gestrichen: glasig, gespenstisch, voller Obertöne.', notation: 'sul pont.' },
      { name: 'Flageolett', text: 'Saite nur leicht berühren: hohe, flötenartige, zarte Töne.', notation: 'o über der Note' },
    ],
    hoertipps: ['Beethoven: 7. Sinfonie, 2. Satz', 'Mahler: 5. Sinfonie, Adagietto (nur Streicher und Harfe)', 'Barber: Adagio for Strings', 'Vivaldi: „Die vier Jahreszeiten“, Winter (Tremolo, Pizzicato)'],
    phrase: 'D5:4 F#5:8 A5 D6:4 C#6:8 B5 A5:2',
    lexikon: 'violine',
  },
  {
    id: 'viola',
    gruppe: 'streicher',
    instrument: 'viola',
    besetzung: '8 bis 12 Bratschen.',
    rolle: 'Die Mittelstimme: füllt die Harmonie, spielt Begleitfiguren und hat einen warmen, herben, manchmal melancholischen Solo-Klang.',
    register: [
      { von: 48, bis: 55, name: 'C-Saite', text: 'Dunkel, herb und kräftig.', phrase: 'C3:4 E3 G3 C4:2' },
      { von: 56, bis: 72, name: 'G- und D-Saite', text: 'Warm, verschleiert; die typische Bratschenfarbe.', phrase: 'G3:4 B3 D4 G4:2' },
      { von: 73, bis: 88, name: 'A-Saite', text: 'Hell und eindringlich, etwas nasal.', phrase: 'A4:4 C5 E5 A5:2' },
    ],
    schreiben: [
      'Notiere im Altschlüssel, in hoher Lage im Violinschlüssel.',
      'Bratschen geben Fülle in der Mitte: zwischen Violinen und Violoncelli nichts unbesetzt lassen.',
      'Ihr Solo-Klang ist melancholisch und warm, oft unterschätzt (Berlioz, „Harold in Italien“).',
    ],
    techniken: [
      { name: 'Begleitfiguren', text: 'Gebrochene Akkorde oder Tonrepetitionen in der Mitte.', phrase: 'C4:8 E4 G4 E4 C4 E4 G4 E4' },
      { name: 'Melodie in der Mitte', text: 'Eine dunkle Melodie, oft mit Violoncelli in Oktaven.', phrase: 'A3:4 C4 E4:2 D4:4 C4 B3:2' },
    ],
    hoertipps: ['Berlioz: „Harold in Italien“', 'Mozart: Sinfonia concertante KV 364', 'Tschaikowsky: 6. Sinfonie, 1. Satz (Bratschen übernehmen das Thema)'],
    phrase: 'A3:4 C4 E4:2 D4:4 C4 B3:2',
    lexikon: 'viola',
  },
  {
    id: 'violoncello',
    gruppe: 'streicher',
    instrument: 'violoncello',
    besetzung: '8 bis 12 Violoncelli.',
    rolle: 'Bass der Streicher und einer der schönsten Melodieklänge des Orchesters. Zusammen mit den Kontrabässen das Fundament; in der Tenorlage ein großer Sänger.',
    register: [
      { von: 36, bis: 49, name: 'C- und G-Saite', text: 'Tief, sonor und voll; der Streicherbass.', phrase: 'C2:4 G2 C3 G2' },
      { von: 50, bis: 62, name: 'D-Saite', text: 'Weich und warm, baritonal.', phrase: 'D3:4 F3 A3 D4:2' },
      { von: 63, bis: 76, name: 'A-Saite', text: 'Die Tenorlage: leuchtend und leidenschaftlich.', phrase: 'A3:4 E4 A4:2' },
    ],
    schreiben: [
      'Notiere im Bassschlüssel, in der Höhe im Tenor- oder Violinschlüssel.',
      'Celli und Bässe im Oktavabstand sind der klassische Orchesterbass.',
      'Eine Cellomelodie in der Tenorlage braucht leise Begleitung darüber, damit sie nicht verdeckt wird.',
      'Pizzicato-Bässe der Celli federn leicht und tragen trotzdem.',
    ],
    techniken: [
      { name: 'Kantilene', text: 'Singende Melodie auf der A-Saite.', phrase: 'A3:4 C4 E4 A4:2 G4:4 E4' },
      { name: 'Pizzicato', text: 'Gezupfter Bass, warm und rund.', klang: 'violoncello-pizz', phrase: 'C2:4 G2 C3 G2', notation: 'pizz.' },
      { name: 'Tremolo', text: 'Grollendes Flirren im Bass, Spannung vor dem Sturm.', klang: 'violoncello-trem', phrase: 'C2:1', notation: 'Striche durch den Notenhals' },
    ],
    hoertipps: ['Saint-Saëns: „Der Schwan“ aus „Karneval der Tiere“', 'Brahms: 2. Klavierkonzert, 3. Satz', 'Rossini: „Wilhelm Tell“, Ouvertüre (fünf Celli am Anfang)', 'Dvořák: Cellokonzert'],
    phrase: 'A2:4 E3 A3:2 G3:4 F3 E3:2',
    lexikon: 'violoncello',
  },
  {
    id: 'kontrabass',
    gruppe: 'streicher',
    instrument: 'kontrabass',
    besetzung: '6 bis 10 Kontrabässe.',
    rolle: 'Das tiefste Fundament: verdoppelt meist die Violoncelli eine Oktave tiefer. Pizzicato-Bässe tragen ein ganzes Orchester.',
    register: [
      { von: 28, bis: 40, name: 'Tiefe', text: 'Ein Fundament, das man mehr spürt als hört; schnelle Läufe verschwimmen.', phrase: 'E1:4 A1 D2 G2' },
      { von: 41, bis: 60, name: 'Mitte', text: 'Klarer und beweglicher.', phrase: 'G2:4 B2 D3 G3' },
    ],
    schreiben: [
      'Notiere eine Oktave höher, als er klingt.',
      'Meist mit den Violoncelli in Oktaven; wo es zu tief wäre, im Einklang mit ihnen.',
      'Wenn die Celli eine Melodie haben, übernehmen die Bässe allein den Bass, oft im Pizzicato.',
      'Ein Bass ohne Celli darüber klingt hohl; ein Bass mit Kontrafagott oder Tuba gewaltig.',
    ],
    techniken: [
      { name: 'Arco', text: 'Gestrichener Bass, lange Töne.', phrase: 'C2:2 G1:2' },
      { name: 'Pizzicato', text: 'Gezupfte Bassläufe, wie im Jazz, aber auch bei Mozart und Brahms.', klang: 'violoncello-pizz', phrase: 'C2:4 E2 G2 C2' },
    ],
    hoertipps: ['Beethoven: 5. Sinfonie, 3. Satz (Trio, Bässe allein)', 'Saint-Saëns: „Karneval der Tiere“, Der Elefant', 'Verdi: „Otello“, 4. Akt (Bässe allein)'],
    phrase: 'C2:4 E2 G2 A2 G2:2 C2',
    lexikon: 'kontrabass',
  },
];

export const atlasEintrag = (id: string) => ATLAS.find((e) => e.id === id);
