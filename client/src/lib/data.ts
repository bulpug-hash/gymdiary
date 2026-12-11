// ============================================================
// TRÉNINKOVÝ PLÁN PODZIM 2026 v5.2 – 13týdenní peaking blok
// Split: Po Dřep | Út Bench | St HIIT | Čt Volno | Pá Mrtvý tah | So HIIT | Ne Volno
// Blok A Akumulace (W1–4) | Blok B Síla (W5–8) | Blok C Intenzifikace (W9–11) | Taper (W12) | Test (W13)
// Cíle: Dřep 185→190 kg | Bench 127→130 kg | Mrtvý tah 230 (z 220×3) | bez Hack Squatu
// Vlnění (objem→overload→back-off), rotace doplňků po blocích, dipy vyřazeny.
// Historie W1–W14 zachována přes LEGACY_PLAN_WEEKS (recoveryData). Zdroje: Israetel, Tuchscherer, Smith, Zatsiorsky, Horschig, Schumann, Viada
// ============================================================

import { nanoid } from 'nanoid';

export type ExerciseCategory = 'main' | 'accessory' | 'isolation' | 'prevention' | 'core' | 'run' | 'superset';

export interface Exercise {
  id: string;
  name: string;
  nameShort?: string;
  category: ExerciseCategory;
  targetSets: string;
  targetReps: string;
  targetWeight?: string;
  rpe?: string;
  note?: string;
  isDropset?: boolean;
  isSuperset?: boolean;
  supersetWith?: string;
  setType?: 'ramp' | 'topset' | 'backoff' | 'normal' | 'deload';
  /** Rozpis jednotlivých pracovních sérií (přehledná tabulka v Plánu) */
  setPlan?: { label: string; weight: string; reps: string; rpe?: string }[];
  description?: string;
  execution?: string;
  whyInPlan?: string;
}

export interface WorkoutDay {
  key: string;
  label: string;
  labelShort: string;
  type: 'lower' | 'upper' | 'fullbody' | 'hiit' | 'run' | 'rest';
  description: string;
  warmup?: string;
  exercises: Exercise[];
}

export interface Week {
  number: number;
  label: string;
  dateFrom: string;
  dateTo: string;
  phase: string;
  phaseKey: 'phase1' | 'phase2' | 'phase3' | 'phase4' | 'deload';
  isDeload?: boolean;
  description: string;
  days: WorkoutDay[];
  warmupSeries?: WarmupSeries;
}

export interface TrainingRecord {
  id: string;
  date: string;
  sets: string;
  weight: string;
  reps: string;
  note: string;
  /** true = jen předvyplněný návrh z plánu (ne skutečně odcvičeno) */
  planned?: boolean;
  /** Skutečně pociťované RPE série (6–10). Bez něj se nepozná, jestli
   *  roste síla, nebo jen únava — 100×8 na RPE 9,5 a na RPE 7 je rozdíl. */
  rpe?: string;
  gym?: string;
  extraActivity?: string;
}

export type RecordsMap = Record<string, TrainingRecord[]>;

export interface RunRecord {
  id: string;
  date: string;
  duration: string;    // e.g. "35"
  distance: string;   // km, e.g. "5.2"
  zone: string;       // e.g. "Zóna 2"
  avgPace?: string;   // e.g. "5:30/km"
  avgHr?: string;     // bpm
  note: string;
  /* --- Metriky z hodinek COROS. Volitelné: starší záznamy z Oury/Stravy je nemají. --- */
  /** Kadence v krocích za minutu, e.g. "158". */
  cadence?: string;
  /** Převýšení v metrech, e.g. "63". */
  ascent?: string;
  /** Tréninková zátěž (TL) podle COROSu, e.g. "145". */
  trainingLoad?: string;
  /** Spálené kalorie, e.g. "563". */
  calories?: string;
  /** „Tempo úsilí" — tempo přepočtené na rovinu, e.g. "6:05/km". */
  adjustedPace?: string;
}

export const RUN_LOG_KEY = '__run_log__';
export type RunRecordsStore = RunRecord[];

export interface HIITRecord {
  id: string;
  date: string;
  type: 'tabata' | 'circuit' | 'amrap' | 'emom' | 'other'; // typ HIIT
  duration: string;      // celková délka v minutách, e.g. "25"
  rounds?: string;       // počet kol, e.g. "8"
  workInterval?: string; // pracovní interval v sekundách, e.g. "20"
  restInterval?: string; // odpočinkový interval v sekundách, e.g. "10"
  zone: string;          // tepová zóna, e.g. "Zóna 4"
  avgHr?: string;        // průměrný TF v bpm, e.g. "165"
  maxHr?: string;        // max TF v bpm, e.g. "185"
  calories?: string;     // spálené kalorie, e.g. "320"
  stravaUrl?: string;    // odkaz na Strava aktivitu
  exercises?: string;    // seznam cviků, e.g. "Burpees, Box jumps, KB swings"
  note: string;
  /** Tréninková zátěž (TL) podle COROSu, e.g. "114". */
  trainingLoad?: string;
}

export const HIIT_LOG_KEY = '__hiit_log__';
export type HIITRecordsStore = HIITRecord[];

/**
 * Ostatní vytrvalostní aktivity — kolo, turistika.
 * Vlastní log, aby nerozhazovaly běžecké tempo ani týdenní kilometry v Progresu.
 */
export interface OtherRecord {
  id: string;
  date: string;
  sport: 'bike' | 'hike';
  /** Název z hodinek, e.g. "Praha Silniční kolo". */
  name: string;
  duration: string;   // čistý čas, e.g. "1:42:34"
  distance: string;   // km
  avgHr?: string;
  avgSpeed?: string;  // e.g. "24,5 km/h"
  ascent?: string;
  calories?: string;
  trainingLoad?: string;
  note: string;
}

export const OTHER_LOG_KEY = '__other_log__';
export type OtherRecordsStore = OtherRecord[];

// ============================================================
// WARM-UP SERIES TYPE
// ============================================================
export interface WarmupSet {
  weight: number;  // kg (20 = tyč)
  reps: number;
  note?: string;
}

export interface WarmupSeries {
  squat: WarmupSet[];
  bench: WarmupSet[];
  deadlift: WarmupSet[];
}

// ============================================================
// GOALS & MAXES
// ============================================================
export const GOALS = { bench: 130, squat: 190, deadlift: 230 };
export const STARTING_MAXES = { bench: 127, squat: 185, deadlift: 230 };
export const CURRENT_MAXES = { bench: 127, squat: 185, deadlift: 230 };
export const PLAN_START_DATE = '2026-08-31'; // W1 starts Monday 31 Aug 2026 (Podzim 2026 plán v5.2)

// ============================================================
// WARM-UP PROTOCOL (shared across all strength days)
// ============================================================
export const WARMUP_PROTOCOL = `5 min rotoped → Dynamický strečink + mobilita (Horschig): banded ankles, thorakální extenze, 90/90 stretch → Aktivace: Lower = glute bridges 2×10 + band walks 2×12 | Upper = scapular push-ups 2×10 + band pull-aparts 2×15 → Rozehřívací série (Zatsiorsky): tyč → 40% → 60% → 75% → pracovní váha. Celkem ~12 min.`;

// ============================================================
// HELPERS
// ============================================================
// NEW SCHEDULE (v4 updated):
// Po = Bench (Upper/Prsa) | Út = Volno | St = HIIT | Čt = Squat (Lower/Nohy)
// Pá = Běh | So = HIIT | Ne = Deadlift (Full Body/Záda)
function upperDay(exercises: Exercise[]): WorkoutDay {
  return {
    key: 'monday', label: 'Pondělí', labelShort: 'Po', type: 'upper',
    description: 'UPPER BODY – Bench focus. Bench + variace + záda, prevence. 80 min.',
    warmup: WARMUP_PROTOCOL,
    exercises,
  };
}
const tuesdayRest: WorkoutDay = {
  key: 'tuesday', label: 'Úterý', labelShort: 'Út', type: 'rest',
  description: 'VOLNO – Regenerace. Spánek, výživa, mobilita.',
  exercises: [],
};
function wednesdayHiit(): WorkoutDay {
  return {
    key: 'wednesday', label: 'Středa', labelShort: 'St', type: 'hiit',
    description: 'HIIT – Skupinová lekce. Pevná lekce — plán nepředepisuje.',
    exercises: [{ id: 'hiit-wed', name: 'HIIT – Skupinová lekce', nameShort: 'HIIT', category: 'run', targetSets: '1', targetReps: '~60 min', note: 'Pevná lekce. Po: 40–60 g rychlých sacharidů okamžitě (AMPK/mTOR interference).' }],
  };
}
function lowerDay(exercises: Exercise[], weekNum?: number): WorkoutDay {
  return {
    key: 'thursday', label: 'Čtvrtek', labelShort: 'Čt', type: 'lower',
    description: 'LOWER BODY – Squat focus. Dřep + variace + doplňky. 80 min.',
    warmup: WARMUP_PROTOCOL,
    exercises,
  };
}
function fridayRun(week: number, type: string, duration: string, zone: string): WorkoutDay {
  return {
    key: 'friday', label: 'Pátek', labelShort: 'Pá', type: 'run',
    description: `BĚH – ${type}. Aerobní kapacita. Zóna 2, progresivní program.`,
    exercises: [{ id: 'run-fri', name: `Běh – ${type}`, nameShort: 'Běh', category: 'run', targetSets: '1', targetReps: duration, note: `${zone}. W${week}: ${type}` }],
  };
}
function saturdayHiit(): WorkoutDay {
  return {
    key: 'saturday', label: 'Sobota', labelShort: 'So', type: 'hiit',
    description: 'HIIT – Skupinová lekce. Pevná lekce.',
    exercises: [{ id: 'hiit-sat', name: 'HIIT – Skupinová lekce', nameShort: 'HIIT', category: 'run', targetSets: '1', targetReps: '~60 min', note: 'Pevná lekce. Regenerace zadního řetězce po squatu.' }],
  };
}
function fullBodyDay(exercises: Exercise[]): WorkoutDay {
  return {
    key: 'sunday', label: 'Neděle', labelShort: 'Ne', type: 'fullbody',
    description: 'FULL BODY – Deadlift focus. Mrtvý tah + bench variace + squat variace. 80 min.',
    warmup: WARMUP_PROTOCOL,
    exercises,
  };
}

// ============================================================
// FÁZE 1: AKUMULACE (W1–4) – 14.4.–11.5.2026
// Intenzita 65–78% 1RM | 6–10 opak | RPE 7–8 | Vysoký objem
// Metoda opakovaného úsilí (Zatsiorsky). Double progression.
// ============================================================

const w1: Week = {
  number: 1, label: 'W1 – Akumulace', dateFrom: '2026-04-20', dateTo: '2026-04-26',
  phase: 'Fáze 1 – Akumulace', phaseKey: 'phase1',
  description: 'W1: Startovní váhy odpovídají RPE 7–8 (Tuchscherer). SQ 78 % 1RM, BP 75 %, DL 84 %. Double progression: nejprve přidej rep, pak váhu.',
  days: [
    upperDay([
      { id: 'bench', name: 'Bench Press (Comp.)', nameShort: 'Bench Press', category: 'main', targetSets: '4', targetReps: '8', targetWeight: '90 kg (75 % 1RM)', rpe: '7–8', note: 'Soutěžní setup: lopatky, arch, leg drive.' },
      { id: 'paused-bench', name: 'Paused Bench Press (2s)', nameShort: 'Paused Bench', category: 'accessory', targetSets: '3', targetReps: '8', targetWeight: '77.5–80 kg', rpe: '7–8', note: '2s pauza na hrudi. Eliminuje bounce. Cílí slabinu (start z prsu).' },
      { id: 'dips', name: 'Dips (weighted)', nameShort: 'Dips', category: 'accessory', targetSets: '3', targetReps: '8–10', targetWeight: 'BW+0–10 kg', rpe: '7–8', note: 'Hrudník + triceps. Předklon trupu → víc prsa.' },
      { id: 'pullup', name: 'Weighted Pull-up', nameShort: 'Pull-up', category: 'accessory', targetSets: '3', targetReps: '6–8', targetWeight: 'BW+0–5 kg', rpe: '7–8', note: 'Vertikální tah. Lats + biceps.' },
      { id: 'face-pulls', name: 'Face Pulls', category: 'prevention', targetSets: '3', targetReps: '15–20', note: 'Lehká. Prehab ramen (Horschig). Superset A1.', isSuperset: true, supersetWith: 'Bicep Curl' },
      { id: 'bicep-curl', name: 'Bicep Curl', category: 'isolation', targetSets: '3', targetReps: '10–12', note: 'Střední. Superset A2.', isSuperset: true, supersetWith: 'Face Pulls' },
      { id: 'ab-wheel', name: 'Ab Wheel / Hanging Leg Raise', nameShort: 'Core', category: 'core', targetSets: '3', targetReps: '10–12', note: 'BW. Core stabilita.' },
    ]),
    tuesdayRest,
    wednesdayHiit(),
    lowerDay([
      { id: 'squat', name: 'Back Squat (Low Bar)', nameShort: 'Back Squat', category: 'main', targetSets: '4', targetReps: '8', targetWeight: '140 kg (78 % 1RM)', rpe: '7–8', note: 'Rovné série. Focus: hloubka, bracing, kontrolovaná excentrika.' },
      { id: 'tempo-squat', name: 'Tempo Squat (3-1-0)', nameShort: 'Tempo Squat', category: 'accessory', targetSets: '3', targetReps: '8', targetWeight: '100 kg', rpe: '7', note: '3s excentrika, 1s pauza. Kontrola v díře.' },
      { id: 'rdl', name: 'Romanian Deadlift (RDL)', nameShort: 'RDL', category: 'accessory', targetSets: '3', targetReps: '10', targetWeight: '120 kg (60 kg/ruka)', rpe: '7–8', note: 'Hip hinge, hamstringy. Straps OK.' },
      { id: 'bulgarian', name: 'Bulgarian Split Squat', nameShort: 'BSS', category: 'accessory', targetSets: '3', targetReps: '10/noha', targetWeight: '30 kg', rpe: '7–8', note: 'Unilaterální quad práce.' },
      { id: 'ghd', name: 'GHD Raise', category: 'core', targetSets: '3', targetReps: '8–10', note: 'BW. Superset A1 s Pallof Press.', isSuperset: true, supersetWith: 'Pallof Press' },
      { id: 'pallof', name: 'Pallof Press', category: 'core', targetSets: '3', targetReps: '10/strana', note: 'Lehká. Superset A2 s GHD Raise.', isSuperset: true, supersetWith: 'GHD Raise' },
    ]),
    fridayRun(1, 'Easy run', '25–35 min', 'Zóna 2 (<75% max TF). Buduje aerobní základ.'),
    saturdayHiit(),
    fullBodyDay([
      { id: 'deadlift', name: 'Deadlift (Konventní)', nameShort: 'Deadlift', category: 'main', targetSets: '3', targetReps: '8', targetWeight: '190 kg (84 % 1RM)', rpe: '7–8', note: 'Soutěžní setup. Důraz na techniku a bracing.' },
      { id: 'floor-press-db', name: 'Floor Press s jednoroučkami (DB)', nameShort: 'Floor Press DB', category: 'accessory', targetSets: '3', targetReps: '8', targetWeight: '30–35 kg/ruka', rpe: '7–8', note: 'Jednorubní floor press. Bez odrazu — čistá síla z hrudi.' },
      { id: 'barbell-row', name: 'Barbell Row', nameShort: 'BB Row', category: 'accessory', targetSets: '3', targetReps: '8–10', targetWeight: '80–100 kg', rpe: '7–8', note: 'Záda, lats. Silná záda = silný deadlift.' },
      { id: 'walking-lunges', name: 'Walking Lunges', nameShort: 'Lunges', category: 'accessory', targetSets: '3', targetReps: '10/noha', targetWeight: '35–45 kg (2×DB)', rpe: '7–8', note: 'Quad + hýždě unilaterálně.' },
      { id: 'nordic-curls', name: 'Nordic Curls', category: 'prevention', targetSets: '3', targetReps: '4–6', note: 'BW. Prevence hamstring. Superset A1.', isSuperset: true, supersetWith: 'Cop. Addukce' },
      { id: 'cop-adduction', name: 'Copenhagen Addukce', nameShort: 'Cop. Add.', category: 'prevention', targetSets: '2', targetReps: '8/strana', note: 'BW. Prevence třísla (Horschig). Superset A2.', isSuperset: true, supersetWith: 'Nordic Curls' },
      { id: 'ab-wheel-dl', name: 'Ab Wheel / Hanging Leg Raise', nameShort: 'Core', category: 'core', targetSets: '3', targetReps: '10–12', note: 'BW. Core / břícho.' },
    ]),
  ],
};

const w2: Week = {
  number: 2, label: 'W2 – Akumulace', dateFrom: '2026-04-27', dateTo: '2026-05-03',
  phase: 'Fáze 1 – Akumulace', phaseKey: 'phase1',
  description: 'W2: Progrese +5 kg SQ, +2.5 BP. DL: reps klesají na 6 (váha roste na 195 kg = 87 % 1RM). Pokud RPE>9 → sniž o 5 % (Tuchscherer).',
  days: [
    upperDay([
      { id: 'bench', name: 'Bench Press (Comp.)', nameShort: 'Bench Press', category: 'main', targetSets: '4', targetReps: '8', targetWeight: '92.5 kg (77 % 1RM)', rpe: '7–8', note: 'Soutěžní setup: lopatky, arch, leg drive.' },
      { id: 'paused-bench', name: 'Paused Bench Press (2s)', nameShort: 'Paused Bench', category: 'accessory', targetSets: '3', targetReps: '8', targetWeight: '80–85 kg', rpe: '7–8', note: '2s pauza na hrudi. Eliminuje bounce. Cílí slabinu (start z prsu).' },
      { id: 'dips', name: 'Dips (weighted)', nameShort: 'Dips', category: 'accessory', targetSets: '3', targetReps: '8–10', targetWeight: 'BW+0–10 kg', rpe: '7–8', note: 'Hrudník + triceps.' },
      { id: 'pullup', name: 'Weighted Pull-up', nameShort: 'Pull-up', category: 'accessory', targetSets: '3', targetReps: '6–8', targetWeight: 'BW+0–5 kg', rpe: '7–8', note: 'Vertikální tah. Lats + biceps.' },
      { id: 'face-pulls', name: 'Face Pulls', category: 'prevention', targetSets: '3', targetReps: '15–20', note: 'Lehká. Prehab ramen. Superset A1.', isSuperset: true, supersetWith: 'Bicep Curl' },
      { id: 'bicep-curl', name: 'Bicep Curl', category: 'isolation', targetSets: '3', targetReps: '10–12', note: 'Střední. Superset A2.', isSuperset: true, supersetWith: 'Face Pulls' },
      { id: 'ab-wheel', name: 'Ab Wheel / Hanging Leg Raise', nameShort: 'Core', category: 'core', targetSets: '3', targetReps: '10–12', note: 'BW. Core stabilita.' },
    ]),
    tuesdayRest,
    wednesdayHiit(),
    lowerDay([
      { id: 'squat', name: 'Back Squat (Low Bar)', nameShort: 'Back Squat', category: 'main', targetSets: '4', targetReps: '8', targetWeight: '145 kg (81 % 1RM)', rpe: '7–8', note: 'Rovné série. Focus: hloubka, bracing, kontrolovaná excentrika.' },
      { id: 'tempo-squat', name: 'Tempo Squat (3-1-0)', nameShort: 'Tempo Squat', category: 'accessory', targetSets: '3', targetReps: '8', targetWeight: '102.5 kg', rpe: '7–8', note: '3s excentrika, 1s pauza. Kontrola v díře.' },
      { id: 'rdl', name: 'Romanian Deadlift (RDL)', nameShort: 'RDL', category: 'accessory', targetSets: '3', targetReps: '10', targetWeight: '130–150 kg', rpe: '7–8', note: 'Hip hinge, hamstringy. Straps OK.' },
      { id: 'bulgarian', name: 'Bulgarian Split Squat', nameShort: 'BSS', category: 'accessory', targetSets: '3', targetReps: '8–10/noha', targetWeight: '30–37.5 kg', rpe: '7–8', note: 'Unilaterální quad práce.' },
      { id: 'ghd', name: 'GHD Raise', category: 'core', targetSets: '3', targetReps: '8–10', note: 'BW–+10 kg. Superset A1.', isSuperset: true, supersetWith: 'Pallof Press' },
      { id: 'pallof', name: 'Pallof Press', category: 'core', targetSets: '3', targetReps: '10/strana', note: 'Střední. Superset A2.', isSuperset: true, supersetWith: 'GHD Raise' },
    ]),
    fridayRun(2, 'Easy run', '25–35 min', 'Zóna 2 (<75% max TF). Nezvyšuj tempo.'),
    saturdayHiit(),
    fullBodyDay([
      { id: 'deadlift', name: 'Deadlift (Konvenční)', nameShort: 'Deadlift', category: 'main', targetSets: '3', targetReps: '6', targetWeight: '195 kg (87 % 1RM)', rpe: '7–8', note: 'Soutěžní setup. Důraz na techniku a bracing.' },
      { id: 'floor-press-db', name: 'Floor Press s jednoroučkami (DB)', nameShort: 'Floor Press DB', category: 'accessory', targetSets: '3', targetReps: '8', targetWeight: '32.5–37.5 kg/ruka', rpe: '7–8', note: 'Jednorubní floor press. Bez odrazu — čistá síla z hrudi.' },
      { id: 'barbell-row', name: 'Barbell Row', nameShort: 'BB Row', category: 'accessory', targetSets: '3', targetReps: '8–10', targetWeight: '80–100 kg', rpe: '7–8', note: 'Záda, lats. Silná záda = silný deadlift.' },
      { id: 'walking-lunges', name: 'Walking Lunges', nameShort: 'Lunges', category: 'accessory', targetSets: '3', targetReps: '10/noha', targetWeight: '35–45 kg (2×DB)', rpe: '7–8', note: 'Quad + hýždě.' },
      { id: 'nordic-curls', name: 'Nordic Curls', category: 'prevention', targetSets: '3', targetReps: '4–6', note: 'BW. Superset A1.', isSuperset: true, supersetWith: 'Cop. Addukce' },
      { id: 'cop-adduction', name: 'Copenhagen Addukce', nameShort: 'Cop. Add.', category: 'prevention', targetSets: '2', targetReps: '8/strana', note: 'BW. Superset A2.', isSuperset: true, supersetWith: 'Nordic Curls' },
      { id: 'ab-wheel-dl', name: 'Ab Wheel / Hanging Leg Raise', nameShort: 'Core', category: 'core', targetSets: '3', targetReps: '10–12', note: 'BW. Core / břícho.' },
    ]),
  ],
};

const w3: Week = {
  number: 3, label: 'W3 – Akumulace', dateFrom: '2026-05-04', dateTo: '2026-05-10',
  phase: 'Fáze 1 – Akumulace', phaseKey: 'phase1',
  description: 'W3: Nejvyšší objem fáze. Reps klesají na 6, váha roste. SQ 83 % 1RM, BP 79 %, DL 89 %. Pokud RPE > 8.5 → sniž váhu o 5% (Tuchscherer).',
  days: [
    upperDay([
      { id: 'bench', name: 'Bench Press (Comp.)', nameShort: 'Bench Press', category: 'main', targetSets: '4', targetReps: '6', targetWeight: '95 kg (79 % 1RM)', rpe: '7–8', note: 'Soutěžní setup: lopatky, arch, leg drive.' },
      { id: 'paused-bench', name: 'Paused Bench Press (2s)', nameShort: 'Paused Bench', category: 'accessory', targetSets: '3', targetReps: '6', targetWeight: '82.5–87.5 kg', rpe: '7–8', note: '2s pauza na hrudi. Eliminuje bounce. Cílí slabinu (start z prsu).' },
      { id: 'dips', name: 'Dips (weighted)', nameShort: 'Dips', category: 'accessory', targetSets: '3', targetReps: '6–8', targetWeight: 'BW+0–10 kg', rpe: '7–8', note: 'Hrudník + triceps.' },
      { id: 'pullup', name: 'Weighted Pull-up', nameShort: 'Pull-up', category: 'accessory', targetSets: '3', targetReps: '6–8', targetWeight: 'BW+0–5 kg', rpe: '7–8', note: 'Vertikální tah.' },
      { id: 'face-pulls', name: 'Face Pulls', category: 'prevention', targetSets: '3', targetReps: '15–20', note: 'Lehká. Superset A1.', isSuperset: true, supersetWith: 'Bicep Curl' },
      { id: 'bicep-curl', name: 'Bicep Curl', category: 'isolation', targetSets: '3', targetReps: '10–12', note: 'Střední. Superset A2.', isSuperset: true, supersetWith: 'Face Pulls' },
      { id: 'ab-wheel', name: 'Ab Wheel / Hanging Leg Raise', nameShort: 'Core', category: 'core', targetSets: '3', targetReps: '10–12', note: 'BW. Core.' },
    ]),
    tuesdayRest,
    wednesdayHiit(),
    lowerDay([
      { id: 'squat', name: 'Back Squat (Low Bar)', nameShort: 'Back Squat', category: 'main', targetSets: '4', targetReps: '6', targetWeight: '150 kg (83 % 1RM)', rpe: '7–8', note: 'Rovné série. Focus: hloubka, bracing, kontrolovaná excentrika.' },
      { id: 'pause-squat', name: 'Pause Squat (2s)', nameShort: 'Pause Squat', category: 'accessory', targetSets: '3', targetReps: '6', targetWeight: '107.5 kg', rpe: '7–8', note: '2s pauza dole. Cílí slabinu (díra).' },
      { id: 'rdl', name: 'Romanian Deadlift (RDL)', nameShort: 'RDL', category: 'accessory', targetSets: '3', targetReps: '8', targetWeight: '130–150 kg', rpe: '7–8', note: 'Hip hinge, hamstringy. Straps OK.' },
      { id: 'bulgarian', name: 'Bulgarian Split Squat', nameShort: 'BSS', category: 'accessory', targetSets: '3', targetReps: '8–10/noha', targetWeight: '30–37.5 kg', rpe: '7–8', note: 'Unilaterální quad práce.' },
      { id: 'ghd', name: 'GHD Raise', category: 'core', targetSets: '3', targetReps: '8–10', note: 'BW–+10 kg. Superset A1.', isSuperset: true, supersetWith: 'Pallof Press' },
      { id: 'pallof', name: 'Pallof Press', category: 'core', targetSets: '3', targetReps: '10/strana', note: 'Lehká. Superset A2.', isSuperset: true, supersetWith: 'GHD Raise' },
    ]),
    fridayRun(3, 'Easy run', '25–35 min', 'Zóna 2 (<75% max TF). Nezvyšuj tempo.'),
    saturdayHiit(),
    fullBodyDay([
      { id: 'deadlift', name: 'Deadlift (Konvenční)', nameShort: 'Deadlift', category: 'main', targetSets: '3', targetReps: '5', targetWeight: '200 kg (89 % 1RM)', rpe: '7–8', note: 'Soutěžní setup. Důraz na techniku a bracing.' },
      { id: 'floor-press-db', name: 'Floor Press s jednoroučkami (DB)', nameShort: 'Floor Press DB', category: 'accessory', targetSets: '3', targetReps: '8', targetWeight: '35–40 kg/ruka', rpe: '7–8', note: 'Jednorubní floor press. Bez odrazu — čistá síla z hrudi.' },
      { id: 'barbell-row', name: 'Barbell Row', nameShort: 'BB Row', category: 'accessory', targetSets: '3', targetReps: '8–10', targetWeight: '80–100 kg', rpe: '7–8', note: 'Záda, lats. Silná záda = silný deadlift.' },
      { id: 'walking-lunges', name: 'Walking Lunges', nameShort: 'Lunges', category: 'accessory', targetSets: '3', targetReps: '10/noha', targetWeight: '35–45 kg (2×DB)', rpe: '7–8', note: 'Quad + hýždě.' },
      { id: 'nordic-curls', name: 'Nordic Curls', category: 'prevention', targetSets: '3', targetReps: '4–6', note: 'BW. Superset A1.', isSuperset: true, supersetWith: 'Cop. Addukce' },
      { id: 'cop-adduction', name: 'Copenhagen Addukce', nameShort: 'Cop. Add.', category: 'prevention', targetSets: '2', targetReps: '8/strana', note: 'BW. Superset A2.', isSuperset: true, supersetWith: 'Nordic Curls' },
      { id: 'ab-wheel-dl', name: 'Ab Wheel / Hanging Leg Raise', nameShort: 'Core', category: 'core', targetSets: '3', targetReps: '10–12', note: 'BW. Core / břícho.' },
    ]),
  ],
};

const w4: Week = {
  number: 4, label: 'W4 – DELOAD', dateFrom: '2026-05-11', dateTo: '2026-05-17',
  phase: 'Fáze 1 – Deload', phaseKey: 'deload', isDeload: true,
  description: 'W4: DELOAD TÝDEN. Objem −40%, intenzita ~69% (Israetel). SQ 69 % 1RM, BP 69 %, DL 73 %. Regenerace CNS. Zatsiorského dvou-faktorový model: únava odezní, fitness zůstane.',
  days: [
    upperDay([
      { id: 'bench', name: 'Bench Press (Comp.)', nameShort: 'Bench Press', category: 'main', targetSets: '3', targetReps: '5', targetWeight: '82.5 kg (69 % 1RM)', rpe: '6–7', note: 'DELOAD.', setType: 'deload' },
      { id: 'paused-bench', name: 'Paused Bench Press (2s)', nameShort: 'Paused Bench', category: 'accessory', targetSets: '2', targetReps: '5', targetWeight: '72.5 kg', rpe: '6', note: 'DELOAD: lehce.', setType: 'deload' },
      { id: 'pullup', name: 'Weighted Pull-up', nameShort: 'Pull-up', category: 'accessory', targetSets: '2', targetReps: '6', targetWeight: 'BW', rpe: '6', note: 'DELOAD.', setType: 'deload' },
      { id: 'face-pulls', name: 'Face Pulls', category: 'prevention', targetSets: '3', targetReps: '15', note: 'Lehká. Prehab (Horschig).', setType: 'deload' },
    ]),
    tuesdayRest,
    wednesdayHiit(),
    lowerDay([
      { id: 'squat', name: 'Back Squat (Low Bar)', nameShort: 'Back Squat', category: 'main', targetSets: '3', targetReps: '5', targetWeight: '125 kg (69 % 1RM)', rpe: '6–7', note: 'DELOAD: −40% objemu (Israetel).', setType: 'deload' },
      { id: 'pause-squat', name: 'Pause Squat (2s)', nameShort: 'Pause Squat', category: 'accessory', targetSets: '2', targetReps: '5', targetWeight: '87.5 kg', rpe: '6', note: 'DELOAD: lehce.', setType: 'deload' },
      { id: 'ghd', name: 'GHD Raise', category: 'core', targetSets: '2', targetReps: '8', note: 'BW. DELOAD.', setType: 'deload' },
    ]),
    fridayRun(4, 'Recovery jog', '20 min', 'Zóna 1–2 (velmi lehce). DELOAD.'),
    saturdayHiit(),
    fullBodyDay([
      { id: 'deadlift', name: 'Deadlift (Konvenční)', nameShort: 'Deadlift', category: 'main', targetSets: '2', targetReps: '5', targetWeight: '165 kg (73 % 1RM)', rpe: '6–7', note: 'DELOAD.', setType: 'deload' },
      { id: 'barbell-row', name: 'Barbell Row', nameShort: 'BB Row', category: 'accessory', targetSets: '2', targetReps: '8', targetWeight: '72.5 kg', rpe: '6', note: 'DELOAD.', setType: 'deload' },
      { id: 'face-pulls', name: 'Face Pulls', category: 'prevention', targetSets: '3', targetReps: '15', note: 'Lehká. Prehab (Horschig).', setType: 'deload' },
      { id: 'ab-wheel-dl', name: 'Ab Wheel', nameShort: 'Core', category: 'core', targetSets: '2', targetReps: '10', note: 'BW. Břícho. DELOAD.', setType: 'deload' },
    ]),
  ],
};

// ============================================================
// FÁZE 2: ROZVOJ SÍLY (W5–8) – 12.5.–8.6.2026
// Intenzita 78–88% 1RM | RPE 8–9 | PYRAMIDOVÁ STRUKTURA
// Ramp → Top Set → Back-off (Tuchscherer + Israetel)
// Strojové doplňky: fatigue management (Israetel s.134)
// ============================================================

const w5: Week = {
  number: 5, label: 'W5 – Síla', dateFrom: '2026-05-18', dateTo: '2026-05-24',
  phase: 'Fáze 2 – Rozvoj síly', phaseKey: 'phase2',
  description: 'W5: Vstup do silové fáze. NÁJEZDNÁ 1 → NÁJEZDNÁ 2 → TOP SET → 2×BACK-OFF (Tuchscherer + Israetel). SQ 85 % 1RM, BP 81 %, DL 88 %.',
  days: [
    upperDay([
      { id: 'bench-ramp1', name: 'Bench Press – NÁJEZDNÁ 1', nameShort: 'Bench N1', category: 'main', targetSets: '1', targetReps: '7', targetWeight: '87.5 kg (73 %)', rpe: '7', note: 'Ramp. 73 % 1RM.', setType: 'ramp' },
      { id: 'bench-ramp2', name: 'Bench Press – NÁJEZDNÁ 2', nameShort: 'Bench N2', category: 'main', targetSets: '1', targetReps: '6', targetWeight: '92.5 kg (77 %)', rpe: '7–8', note: 'Ramp. 77 % 1RM.', setType: 'ramp' },
      { id: 'bench-top', name: 'Bench Press – TOP SET', nameShort: 'Bench TOP', category: 'main', targetSets: '1', targetReps: '5', targetWeight: '97.5 kg (81 %)', rpe: '8–9', note: 'VRCHOLNÁ SÉRIE.', setType: 'topset' },
      { id: 'bench-bo', name: 'Bench Press – BACK-OFF', nameShort: 'Bench BO', category: 'main', targetSets: '2', targetReps: '6', targetWeight: '90 kg (−7 %)', rpe: '7–8', note: 'Sestupné série.', setType: 'backoff' },
      { id: 'spoto', name: 'Spoto Press (2–3 cm)', nameShort: 'Spoto Press', category: 'accessory', targetSets: '3', targetReps: '6', targetWeight: '85 kg', rpe: '8', note: 'Cílí start z prsu. 2–3 cm nad hrudníkem.' },
      { id: 'lat-pulldown', name: 'Lat Pulldown (stroj)', nameShort: 'Lat Pulldown', category: 'accessory', targetSets: '3', targetReps: '8–12', targetWeight: 'Střední–těžká', rpe: '7–8', note: 'Fatigue mgmt lats (Israetel s. 92).' },
      { id: 'dips', name: 'Weighted Dips', nameShort: 'Dips', category: 'accessory', targetSets: '3', targetReps: '6', targetWeight: '+5–10 kg', rpe: '7–8', note: 'Press hypertrofie. Superset A1.', isSuperset: true, supersetWith: 'Face Pulls' },
      { id: 'face-pulls', name: 'Face Pulls', category: 'prevention', targetSets: '3', targetReps: '15–20', note: 'Lehká. Prehab (Horschig). Superset A2.', isSuperset: true, supersetWith: 'Dips' },
    ]),
    tuesdayRest,
    wednesdayHiit(),
    lowerDay([
      { id: 'squat-ramp1', name: 'Back Squat – NÁJEZDNÁ 1', nameShort: 'Squat N1', category: 'main', targetSets: '1', targetReps: '7', targetWeight: '135 kg (75 %)', rpe: '7', note: 'Ramp. 75 % 1RM. Objem.', setType: 'ramp' },
      { id: 'squat-ramp2', name: 'Back Squat – NÁJEZDNÁ 2', nameShort: 'Squat N2', category: 'main', targetSets: '1', targetReps: '6', targetWeight: '145 kg (81 %)', rpe: '7–8', note: 'Ramp. 81 % 1RM.', setType: 'ramp' },
      { id: 'squat-top', name: 'Back Squat – TOP SET', nameShort: 'Squat TOP', category: 'main', targetSets: '1', targetReps: '5', targetWeight: '152.5 kg (85 %)', rpe: '8–9', note: 'VRCHOLNÁ SÉRIE. Autoreguluj! (Tuchscherer)', setType: 'topset' },
      { id: 'squat-bo', name: 'Back Squat – BACK-OFF', nameShort: 'Squat BO', category: 'main', targetSets: '2', targetReps: '6', targetWeight: '142.5 kg (−7 %)', rpe: '7–8', note: 'Sestupné série. Dodej objem po top setu.', setType: 'backoff' },
      { id: 'pause-squat', name: 'Pause Squat (2s)', nameShort: 'Pause Squat', category: 'accessory', targetSets: '3', targetReps: '5', targetWeight: '107.5 kg', rpe: '8', note: '2s pauza dole. Cílí sticking point (díra).' },
      { id: 'ghd', name: 'GHD Raise', category: 'core', targetSets: '3', targetReps: '8–10', note: 'BW. Superset A1.', isSuperset: true, supersetWith: 'Pallof Press' },
      { id: 'pallof', name: 'Pallof Press', category: 'core', targetSets: '2', targetReps: '10/strana', note: 'Střední. Superset A2.', isSuperset: true, supersetWith: 'GHD Raise' },
    ]),
    fridayRun(5, 'Tempo run', '30 min', '10 min easy + 10 min tempo + 10 min easy. Zóna 2–3'),
    saturdayHiit(),
    fullBodyDay([
      { id: 'deadlift-ramp1', name: 'Deadlift – NÁJEZDNÁ 1', nameShort: 'DL N1', category: 'main', targetSets: '1', targetReps: '7', targetWeight: '177.5 kg (79 %)', rpe: '7', note: 'Ramp. 79 % 1RM.', setType: 'ramp' },
      { id: 'deadlift-ramp2', name: 'Deadlift – NÁJEZDNÁ 2', nameShort: 'DL N2', category: 'main', targetSets: '1', targetReps: '6', targetWeight: '187.5 kg (83 %)', rpe: '7–8', note: 'Ramp. 83 % 1RM.', setType: 'ramp' },
      { id: 'deadlift-top', name: 'Deadlift – TOP SET', nameShort: 'DL TOP', category: 'main', targetSets: '1', targetReps: '5', targetWeight: '197.5 kg (88 %)', rpe: '8–9', note: 'VRCHOLNÁ SÉRIE.', setType: 'topset' },
      { id: 'deadlift-bo', name: 'Deadlift – BACK-OFF', nameShort: 'DL BO', category: 'main', targetSets: '2', targetReps: '6', targetWeight: '185 kg (−7 %)', rpe: '7–8', note: 'Sestupné série.', setType: 'backoff' },
      { id: 'floor-press-db', name: 'Floor Press s jednoroučkami (DB)', nameShort: 'Floor Press DB', category: 'accessory', targetSets: '3', targetReps: '6', targetWeight: '32.5–37.5 kg/ruka', rpe: '7–8', note: 'Jednorubní floor press — čistá síla z hrudi.' },
      { id: 'cable-row', name: 'Cable Row (stroj)', nameShort: 'Cable Row', category: 'accessory', targetSets: '3', targetReps: '8–10', targetWeight: 'Střední', rpe: '8', note: 'Superset A1.', isSuperset: true, supersetWith: 'Nordic Curls' },
      { id: 'nordic-curls', name: 'Nordic Curls', category: 'prevention', targetSets: '3', targetReps: '5', note: 'BW. Prevence (Horschig). Superset A2.', isSuperset: true, supersetWith: 'Cable Row' },
      { id: 'ab-wheel-dl', name: 'Ab Wheel / Hanging Leg Raise', nameShort: 'Core', category: 'core', targetSets: '3', targetReps: '10–12', note: 'BW. Core / břícho.' },
    ]),
  ],
};

const w6: Week = {
  number: 6, label: 'W6 – Síla', dateFrom: '2026-05-25', dateTo: '2026-05-31',
  phase: 'Fáze 2 – Rozvoj síly', phaseKey: 'phase2',
  description: 'W6: Progrese +5 kg SQ, +2.5 BP, +5 DL. SQ 88 % 1RM, BP 83 %, DL 90 %. Reps klesá na 4 na top setu.',
  days: [
    upperDay([
      { id: 'bench-ramp1', name: 'Bench Press – NÁJEZDNÁ 1', nameShort: 'Bench N1', category: 'main', targetSets: '1', targetReps: '6', targetWeight: '90 kg (75 %)', rpe: '7', note: 'Ramp. 75 % 1RM.', setType: 'ramp' },
      { id: 'bench-ramp2', name: 'Bench Press – NÁJEZDNÁ 2', nameShort: 'Bench N2', category: 'main', targetSets: '1', targetReps: '5', targetWeight: '95 kg (79 %)', rpe: '7–8', note: 'Ramp. 79 % 1RM.', setType: 'ramp' },
      { id: 'bench-top', name: 'Bench Press – TOP SET', nameShort: 'Bench TOP', category: 'main', targetSets: '1', targetReps: '4', targetWeight: '100 kg (83 %)', rpe: '8–9', note: 'VRCHOLNÁ SÉRIE.', setType: 'topset' },
      { id: 'bench-bo', name: 'Bench Press – BACK-OFF', nameShort: 'Bench BO', category: 'main', targetSets: '2', targetReps: '5', targetWeight: '92.5 kg (−7 %)', rpe: '7–8', note: 'Sestupné série.', setType: 'backoff' },
      { id: 'spoto', name: 'Spoto Press (2–3 cm)', nameShort: 'Spoto Press', category: 'accessory', targetSets: '3', targetReps: '5', targetWeight: '87.5 kg', rpe: '8', note: 'Cílí start z prsu. 2–3 cm nad hrudníkem.' },
      { id: 'lat-pulldown', name: 'Lat Pulldown (stroj)', nameShort: 'Lat Pulldown', category: 'accessory', targetSets: '3', targetReps: '8–12', targetWeight: 'Střední–těžká', rpe: '7–8', note: 'Fatigue mgmt lats (Israetel s. 92).' },
      { id: 'dips', name: 'Weighted Dips', nameShort: 'Dips', category: 'accessory', targetSets: '3', targetReps: '5', targetWeight: '+5–10 kg', rpe: '7–8', note: 'Press hypertrofie. Superset A1.', isSuperset: true, supersetWith: 'Face Pulls' },
      { id: 'face-pulls', name: 'Face Pulls', category: 'prevention', targetSets: '3', targetReps: '15–20', note: 'Lehká. Prehab (Horschig). Superset A2.', isSuperset: true, supersetWith: 'Dips' },
    ]),
    tuesdayRest,
    wednesdayHiit(),
    lowerDay([
      { id: 'squat-ramp1', name: 'Back Squat – NÁJEZDNÁ 1', nameShort: 'Squat N1', category: 'main', targetSets: '1', targetReps: '6', targetWeight: '142.5 kg (79 %)', rpe: '7', note: 'Ramp. 79 % 1RM. Objem.', setType: 'ramp' },
      { id: 'squat-ramp2', name: 'Back Squat – NÁJEZDNÁ 2', nameShort: 'Squat N2', category: 'main', targetSets: '1', targetReps: '5', targetWeight: '150 kg (83 %)', rpe: '7–8', note: 'Ramp. 83 % 1RM.', setType: 'ramp' },
      { id: 'squat-top', name: 'Back Squat – TOP SET', nameShort: 'Squat TOP', category: 'main', targetSets: '1', targetReps: '4', targetWeight: '157.5 kg (88 %)', rpe: '8–9', note: 'VRCHOLNÁ SÉRIE. Autoreguluj! (Tuchscherer)', setType: 'topset' },
      { id: 'squat-bo', name: 'Back Squat – BACK-OFF', nameShort: 'Squat BO', category: 'main', targetSets: '2', targetReps: '5', targetWeight: '147.5 kg (−7 %)', rpe: '7–8', note: 'Sestupné série.', setType: 'backoff' },
      { id: 'pause-squat', name: 'Pause Squat (2s)', nameShort: 'Pause Squat', category: 'accessory', targetSets: '3', targetReps: '4', targetWeight: '112.5 kg', rpe: '8', note: '2s pauza dole. Cílí sticking point (díra).' },
      { id: 'ghd', name: 'GHD Raise', category: 'core', targetSets: '3', targetReps: '8–10', note: 'BW. Superset A1.', isSuperset: true, supersetWith: 'Pallof Press' },
      { id: 'pallof', name: 'Pallof Press', category: 'core', targetSets: '2', targetReps: '10/strana', note: 'Střední. Superset A2.', isSuperset: true, supersetWith: 'GHD Raise' },
    ]),
    fridayRun(6, 'Tempo run', '32 min', '8 min easy + 15 min tempo + 9 min easy. Zóna 2–3'),
    saturdayHiit(),
    fullBodyDay([
      { id: 'deadlift-ramp1', name: 'Deadlift – NÁJEZDNÁ 1', nameShort: 'DL N1', category: 'main', targetSets: '1', targetReps: '6', targetWeight: '182.5 kg (81 %)', rpe: '7', note: 'Ramp. 81 % 1RM.', setType: 'ramp' },
      { id: 'deadlift-ramp2', name: 'Deadlift – NÁJEZDNÁ 2', nameShort: 'DL N2', category: 'main', targetSets: '1', targetReps: '5', targetWeight: '192.5 kg (86 %)', rpe: '7–8', note: 'Ramp. 86 % 1RM.', setType: 'ramp' },
      { id: 'deadlift-top', name: 'Deadlift – TOP SET', nameShort: 'DL TOP', category: 'main', targetSets: '1', targetReps: '4', targetWeight: '202.5 kg (90 %)', rpe: '8–9', note: 'VRCHOLNÁ SÉRIE.', setType: 'topset' },
      { id: 'deadlift-bo', name: 'Deadlift – BACK-OFF', nameShort: 'DL BO', category: 'main', targetSets: '2', targetReps: '5', targetWeight: '190 kg (−7 %)', rpe: '7–8', note: 'Sestupné série.', setType: 'backoff' },
      { id: 'floor-press-db', name: 'Floor Press s jednoroučkami (DB)', nameShort: 'Floor Press DB', category: 'accessory', targetSets: '3', targetReps: '5', targetWeight: '35–40 kg/ruka', rpe: '7–8', note: 'Jednorubní floor press — čistá síla z hrudi.' },
      { id: 'cable-row', name: 'Cable Row (stroj)', nameShort: 'Cable Row', category: 'accessory', targetSets: '3', targetReps: '8–10', targetWeight: 'Střední', rpe: '8', note: 'Superset A1.', isSuperset: true, supersetWith: 'Nordic Curls' },
      { id: 'nordic-curls', name: 'Nordic Curls', category: 'prevention', targetSets: '3', targetReps: '5', note: 'BW. Prevence (Horschig). Superset A2.', isSuperset: true, supersetWith: 'Cable Row' },
      { id: 'ab-wheel-dl', name: 'Ab Wheel / Hanging Leg Raise', nameShort: 'Core', category: 'core', targetSets: '3', targetReps: '10–12', note: 'BW. Core / břícho.' },
    ]),
  ],
};

const w7: Week = {
  number: 7, label: 'W7 – Síla', dateFrom: '2026-06-01', dateTo: '2026-06-07',
  phase: 'Fáze 2 – Rozvoj síly', phaseKey: 'phase2',
  description: 'W7: Nejvyšší intenzita fáze. Triplety na top setu. SQ 90 % 1RM, BP 88 %, DL 92 %. Volitelně: řetězy na nájezdných sériích squatu (Zatsiorsky).',
  days: [
    upperDay([
      { id: 'bench-ramp1', name: 'Bench Press – NÁJEZDNÁ 1', nameShort: 'Bench N1', category: 'main', targetSets: '1', targetReps: '5', targetWeight: '95 kg (79 %)', rpe: '7', note: 'Ramp. 79 % 1RM.', setType: 'ramp' },
      { id: 'bench-ramp2', name: 'Bench Press – NÁJEZDNÁ 2', nameShort: 'Bench N2', category: 'main', targetSets: '1', targetReps: '4', targetWeight: '100 kg (83 %)', rpe: '7–8', note: 'Ramp. 83 % 1RM.', setType: 'ramp' },
      { id: 'bench-top', name: 'Bench Press – TOP SET', nameShort: 'Bench TOP', category: 'main', targetSets: '1', targetReps: '3', targetWeight: '105 kg (88 %)', rpe: '8–9', note: 'VRCHOLNÁ SÉRIE.', setType: 'topset' },
      { id: 'bench-bo', name: 'Bench Press – BACK-OFF', nameShort: 'Bench BO', category: 'main', targetSets: '2', targetReps: '4', targetWeight: '97.5 kg (−7 %)', rpe: '7–8', note: 'Sestupné série.', setType: 'backoff' },
      { id: 'spoto', name: 'Spoto Press (2–3 cm)', nameShort: 'Spoto Press', category: 'accessory', targetSets: '3', targetReps: '4', targetWeight: '92.5 kg', rpe: '8', note: 'Cílí start z prsu. 2–3 cm nad hrudníkem.' },
      { id: 'lat-pulldown', name: 'Lat Pulldown (stroj)', nameShort: 'Lat Pulldown', category: 'accessory', targetSets: '3', targetReps: '8–12', targetWeight: 'Střední–těžká', rpe: '7–8', note: 'Fatigue mgmt lats (Israetel s. 92).' },
      { id: 'dips', name: 'Weighted Dips', nameShort: 'Dips', category: 'accessory', targetSets: '3', targetReps: '4', targetWeight: '+5–10 kg', rpe: '7–8', note: 'Press hypertrofie. Superset A1.', isSuperset: true, supersetWith: 'Face Pulls' },
      { id: 'face-pulls', name: 'Face Pulls', category: 'prevention', targetSets: '3', targetReps: '15–20', note: 'Lehká. Prehab (Horschig). Superset A2.', isSuperset: true, supersetWith: 'Dips' },
    ]),
    tuesdayRest,
    wednesdayHiit(),
    lowerDay([
      { id: 'squat-ramp1', name: 'Back Squat – NÁJEZDNÁ 1', nameShort: 'Squat N1', category: 'main', targetSets: '1', targetReps: '5', targetWeight: '147.5 kg (82 %)', rpe: '7', note: 'Ramp. 82 % 1RM. Objem.', setType: 'ramp' },
      { id: 'squat-ramp2', name: 'Back Squat – NÁJEZDNÁ 2', nameShort: 'Squat N2', category: 'main', targetSets: '1', targetReps: '4', targetWeight: '155 kg (86 %)', rpe: '7–8', note: 'Ramp. 86 % 1RM.', setType: 'ramp' },
      { id: 'squat-top', name: 'Back Squat – TOP SET', nameShort: 'Squat TOP', category: 'main', targetSets: '1', targetReps: '3', targetWeight: '162.5 kg (90 %)', rpe: '8–9', note: 'VRCHOLNÁ SÉRIE. Autoreguluj! (Tuchscherer)', setType: 'topset' },
      { id: 'squat-bo', name: 'Back Squat – BACK-OFF', nameShort: 'Squat BO', category: 'main', targetSets: '2', targetReps: '4', targetWeight: '152.5 kg (−7 %)', rpe: '7–8', note: 'Sestupné série.', setType: 'backoff' },
      { id: 'pause-squat', name: 'Pause Squat (2s)', nameShort: 'Pause Squat', category: 'accessory', targetSets: '3', targetReps: '3', targetWeight: '115 kg', rpe: '8', note: '2s pauza dole. Cílí sticking point (díra).' },
      { id: 'ghd', name: 'GHD Raise', category: 'core', targetSets: '3', targetReps: '8–10', note: 'BW. Superset A1.', isSuperset: true, supersetWith: 'Pallof Press' },
      { id: 'pallof', name: 'Pallof Press', category: 'core', targetSets: '2', targetReps: '10/strana', note: 'Střední. Superset A2.', isSuperset: true, supersetWith: 'GHD Raise' },
    ]),
    fridayRun(7, 'Intervaly', '30 min', '10 min easy + 4×2 min hard/2 min easy + 6 min easy. Zóna 2–4'),
    saturdayHiit(),
    fullBodyDay([
      { id: 'deadlift-ramp1', name: 'Deadlift – NÁJEZDNÁ 1', nameShort: 'DL N1', category: 'main', targetSets: '1', targetReps: '5', targetWeight: '187.5 kg (83 %)', rpe: '7', note: 'Ramp. 83 % 1RM.', setType: 'ramp' },
      { id: 'deadlift-ramp2', name: 'Deadlift – NÁJEZDNÁ 2', nameShort: 'DL N2', category: 'main', targetSets: '1', targetReps: '4', targetWeight: '197.5 kg (88 %)', rpe: '7–8', note: 'Ramp. 88 % 1RM.', setType: 'ramp' },
      { id: 'deadlift-top', name: 'Deadlift – TOP SET', nameShort: 'DL TOP', category: 'main', targetSets: '1', targetReps: '3', targetWeight: '207.5 kg (92 %)', rpe: '8–9', note: 'VRCHOLNÁ SÉRIE.', setType: 'topset' },
      { id: 'deadlift-bo', name: 'Deadlift – BACK-OFF', nameShort: 'DL BO', category: 'main', targetSets: '2', targetReps: '4', targetWeight: '195 kg (−7 %)', rpe: '7–8', note: 'Sestupné série.', setType: 'backoff' },
      { id: 'floor-press-db', name: 'Floor Press s jednoroučkami (DB)', nameShort: 'Floor Press DB', category: 'accessory', targetSets: '3', targetReps: '4', targetWeight: '37.5–42.5 kg/ruka', rpe: '7–8', note: 'Jednorubní floor press — čistá síla z hrudi.' },
      { id: 'cable-row', name: 'Cable Row (stroj)', nameShort: 'Cable Row', category: 'accessory', targetSets: '3', targetReps: '8–10', targetWeight: 'Střední', rpe: '8', note: 'Superset A1.', isSuperset: true, supersetWith: 'Nordic Curls' },
      { id: 'nordic-curls', name: 'Nordic Curls', category: 'prevention', targetSets: '3', targetReps: '5', note: 'BW. Prevence (Horschig). Superset A2.', isSuperset: true, supersetWith: 'Cable Row' },
      { id: 'ab-wheel-dl', name: 'Ab Wheel / Hanging Leg Raise', nameShort: 'Core', category: 'core', targetSets: '3', targetReps: '10–12', note: 'BW. Core / břícho.' },
    ]),
  ],
};

const w8: Week = {
  number: 8, label: 'W8 – DELOAD', dateFrom: '2026-06-08', dateTo: '2026-06-14',
  phase: 'Fáze 2 – Deload', phaseKey: 'deload', isDeload: true,
  description: 'W8: DELOAD TÝDEN. Objem −50%, váhy ~74–82 % (Israetel). SQ 82 % 1RM, BP 77 %, DL 81 %. Regenerace CNS před intenzifikací.',
  days: [
    upperDay([
      { id: 'bench-ramp1', name: 'Bench Press – NÁJEZDNÁ 1', nameShort: 'Bench N1', category: 'main', targetSets: '1', targetReps: '5', targetWeight: '82.5 kg (69 %)', rpe: '7', note: 'DELOAD ramp.', setType: 'ramp' },
      { id: 'bench-ramp2', name: 'Bench Press – NÁJEZDNÁ 2', nameShort: 'Bench N2', category: 'main', targetSets: '1', targetReps: '4', targetWeight: '87.5 kg (73 %)', rpe: '7–8', note: 'DELOAD ramp.', setType: 'ramp' },
      { id: 'bench-top', name: 'Bench Press – TOP SET', nameShort: 'Bench TOP', category: 'main', targetSets: '1', targetReps: '3', targetWeight: '92.5 kg (77 %)', rpe: '8–9', note: 'DELOAD top set.', setType: 'topset' },
      { id: 'bench-bo', name: 'Bench Press', nameShort: 'Bench BO', category: 'main', targetSets: '3', targetReps: '3', targetWeight: '77.5 kg', rpe: '6–7', note: 'DELOAD.', setType: 'deload' },
      { id: 'spoto', name: 'Spoto Press (2–3 cm)', nameShort: 'Spoto Press', category: 'accessory', targetSets: '2', targetReps: '3', targetWeight: '72.5 kg', rpe: '6', note: 'DELOAD.', setType: 'deload' },
      { id: 'face-pulls', name: 'Face Pulls', category: 'prevention', targetSets: '3', targetReps: '15', note: 'Lehká. Prehab.', setType: 'deload' },
    ]),
    tuesdayRest,
    wednesdayHiit(),
    lowerDay([
      { id: 'squat-ramp1', name: 'Back Squat – NÁJEZDNÁ 1', nameShort: 'Squat N1', category: 'main', targetSets: '1', targetReps: '5', targetWeight: '132.5 kg (74 %)', rpe: '7', note: 'DELOAD ramp. 74 % 1RM.', setType: 'ramp' },
      { id: 'squat-ramp2', name: 'Back Squat – NÁJEZDNÁ 2', nameShort: 'Squat N2', category: 'main', targetSets: '1', targetReps: '4', targetWeight: '140 kg (78 %)', rpe: '7–8', note: 'DELOAD ramp. 78 % 1RM.', setType: 'ramp' },
      { id: 'squat-top', name: 'Back Squat – TOP SET', nameShort: 'Squat TOP', category: 'main', targetSets: '1', targetReps: '3', targetWeight: '147.5 kg (82 %)', rpe: '8–9', note: 'DELOAD top set. Autoreguluj! (Tuchscherer)', setType: 'topset' },
      { id: 'squat-bo', name: 'Back Squat', nameShort: 'Squat BO', category: 'main', targetSets: '3', targetReps: '3', targetWeight: '125 kg', rpe: '6–7', note: 'DELOAD: lehké triplety.', setType: 'deload' },
      { id: 'pause-squat', name: 'Pause Squat (2s)', nameShort: 'Pause Squat', category: 'accessory', targetSets: '2', targetReps: '3', targetWeight: '92.5 kg', rpe: '6', note: 'DELOAD.', setType: 'deload' },
    ]),
    fridayRun(8, 'Recovery jog', '20 min', 'Zóna 1–2 (lehce). DELOAD.'),
    saturdayHiit(),
    fullBodyDay([
      { id: 'deadlift-ramp1', name: 'Deadlift – NÁJEZDNÁ 1', nameShort: 'DL N1', category: 'main', targetSets: '1', targetReps: '5', targetWeight: '165 kg (73 %)', rpe: '7', note: 'DELOAD ramp.', setType: 'ramp' },
      { id: 'deadlift-ramp2', name: 'Deadlift – NÁJEZDNÁ 2', nameShort: 'DL N2', category: 'main', targetSets: '1', targetReps: '4', targetWeight: '172.5 kg (77 %)', rpe: '7–8', note: 'DELOAD ramp.', setType: 'ramp' },
      { id: 'deadlift-top', name: 'Deadlift – TOP SET', nameShort: 'DL TOP', category: 'main', targetSets: '1', targetReps: '3', targetWeight: '182.5 kg (81 %)', rpe: '8–9', note: 'DELOAD top set.', setType: 'topset' },
      { id: 'deadlift-bo', name: 'Deadlift', nameShort: 'DL BO', category: 'main', targetSets: '2', targetReps: '3', targetWeight: '150 kg', rpe: '6–7', note: 'DELOAD.', setType: 'deload' },
      { id: 'barbell-row', name: 'Barbell Row', nameShort: 'BB Row', category: 'accessory', targetSets: '2', targetReps: '8', targetWeight: '72.5 kg', rpe: '6', note: 'DELOAD.', setType: 'deload' },
    ]),
  ],
};

// ============================================================
// FÁZE 3: INTENZIFIKACE (W9–12) – 9.6.–6.7.2026
// Intenzita 85–95% 1RM | RPE 9 | Metoda maximálního úsilí
// Pyramida: ramp → top set → back-off (−8%)
// ============================================================

const w9: Week = {
  number: 9, label: 'W9 – Intenzifikace', dateFrom: '2026-06-15', dateTo: '2026-06-21',
  phase: 'Fáze 3 – Intenzifikace', phaseKey: 'phase3',
  description: 'W9: Vstup do intenzifikace. RAMP 1 → RAMP 2 → TOP SET → 2×BACK-OFF. SQ 90 % 1RM, BP 88 %, DL 92 %. Metoda max. úsílí (Zatsiorsky). Back-off −93 % top setu.',
  days: [
    upperDay([
      { id: 'bench-ramp1', name: 'Bench Press – RAMP 1', nameShort: 'Bench R1', category: 'main', targetSets: '1', targetReps: '4', targetWeight: '97.5 kg (81 %)', rpe: '7–8', note: 'Ramp.', setType: 'ramp' },
      { id: 'bench-ramp2', name: 'Bench Press – RAMP 2', nameShort: 'Bench R2', category: 'main', targetSets: '1', targetReps: '3', targetWeight: '102.5 kg (85 %)', rpe: '8', note: 'Ramp.', setType: 'ramp' },
      { id: 'bench-top', name: 'Bench Press – TOP SET', nameShort: 'Bench TOP', category: 'main', targetSets: '1', targetReps: '3', targetWeight: '105 kg (88 %)', rpe: '9', note: 'VRCHOLNÁ SÉRIE.', setType: 'topset' },
      { id: 'bench-bo', name: 'Bench Press – BACK-OFF', nameShort: 'Bench BO', category: 'main', targetSets: '2', targetReps: '3', targetWeight: '97.5 kg (81 %)', rpe: '8', note: 'Back-off ~93 %.', setType: 'backoff' },
      { id: 'spoto', name: 'Spoto Press (2–3 cm)', nameShort: 'Spoto Press', category: 'accessory', targetSets: '3', targetReps: '3', targetWeight: '92.5 kg', rpe: '8–9', note: 'Cílí start z prsu.' },
      { id: 'cable-row', name: 'Cable Row (kladka vsedě)', nameShort: 'Cable Row', category: 'accessory', targetSets: '3', targetReps: '8–10', targetWeight: 'Střední–těžká', rpe: '8', note: 'Záda, lats. Fatigue mgmt (Israetel s. 134).' },
      { id: 'tricep-pushdown', name: 'Tricep Pushdown', nameShort: 'Tricep', category: 'accessory', targetSets: '3', targetReps: '6', targetWeight: 'Střední', rpe: '7', note: 'Superset A1.', isSuperset: true, supersetWith: 'Face Pulls' },
      { id: 'face-pulls', name: 'Face Pulls', category: 'prevention', targetSets: '3', targetReps: '15–20', note: 'Lehká. Prehab. Superset A2.', isSuperset: true, supersetWith: 'Tricep Pushdown' },
    ]),
    tuesdayRest,
    wednesdayHiit(),
    lowerDay([
      { id: 'squat-ramp1', name: 'Back Squat – RAMP 1', nameShort: 'Squat R1', category: 'main', targetSets: '1', targetReps: '4', targetWeight: '150 kg (83 %)', rpe: '7–8', note: 'Rampovací série.', setType: 'ramp' },
      { id: 'squat-ramp2', name: 'Back Squat – RAMP 2', nameShort: 'Squat R2', category: 'main', targetSets: '1', targetReps: '3', targetWeight: '157.5 kg (88 %)', rpe: '8', note: 'Rampovací série.', setType: 'ramp' },
      { id: 'squat-top', name: 'Back Squat – TOP SET', nameShort: 'Squat TOP', category: 'main', targetSets: '1', targetReps: '3', targetWeight: '162.5 kg (90 %)', rpe: '9', note: 'VRCHOLNÁ SÉRIE. RPE 9 (1 RIR).', setType: 'topset' },
      { id: 'squat-bo', name: 'Back Squat – BACK-OFF', nameShort: 'Squat BO', category: 'main', targetSets: '2', targetReps: '3', targetWeight: '152.5 kg (85 %)', rpe: '8', note: 'Back-off ~93 % top setu.', setType: 'backoff' },
      { id: 'pause-squat', name: 'Pause Squat (2s)', nameShort: 'Pause Squat', category: 'accessory', targetSets: '3', targetReps: '3', targetWeight: '120 kg', rpe: '8', note: 'Variace pro cílení slabin.' },
      { id: 'leg-press', name: 'Leg Press (stroj)', nameShort: 'Leg Press', category: 'accessory', targetSets: '3', targetReps: '8–10', targetWeight: 'Stroj — těžká', rpe: '7–8', note: 'Fatigue mgmt (Israetel s. 92): quad objem po těžkém squatu.' },
      { id: 'ghd', name: 'GHD Raise', category: 'core', targetSets: '3', targetReps: '6–8', note: 'BW+. Superset A1.', isSuperset: true, supersetWith: 'Pallof Press' },
      { id: 'pallof', name: 'Pallof Press', category: 'core', targetSets: '2', targetReps: '10/strana', note: 'Střední. Superset A2.', isSuperset: true, supersetWith: 'GHD Raise' },
    ]),
    fridayRun(9, 'Tempo run', '35 min', '8 min easy + 18 min tempo + 9 min easy. Zóna 2–3'),
    saturdayHiit(),
    fullBodyDay([
      { id: 'deadlift-ramp1', name: 'Deadlift – RAMP 1', nameShort: 'DL R1', category: 'main', targetSets: '1', targetReps: '4', targetWeight: '195 kg (87 %)', rpe: '7–8', note: 'Ramp.', setType: 'ramp' },
      { id: 'deadlift-ramp2', name: 'Deadlift – RAMP 2', nameShort: 'DL R2', category: 'main', targetSets: '1', targetReps: '3', targetWeight: '202.5 kg (90 %)', rpe: '8', note: 'Ramp.', setType: 'ramp' },
      { id: 'deadlift-top', name: 'Deadlift – TOP SET', nameShort: 'DL TOP', category: 'main', targetSets: '1', targetReps: '3', targetWeight: '207.5 kg (92 %)', rpe: '9', note: 'VRCHOLNÁ SÉRIE.', setType: 'topset' },
      { id: 'deadlift-bo', name: 'Deadlift – BACK-OFF', nameShort: 'DL BO', category: 'main', targetSets: '2', targetReps: '3', targetWeight: '195 kg (87 %)', rpe: '8', note: 'Back-off ~93 %.', setType: 'backoff' },
      { id: 'pause-squat', name: 'Pause Squat (2s)', nameShort: 'Pause Squat', category: 'accessory', targetSets: '3', targetReps: '3', targetWeight: '120 kg', rpe: '8', note: 'Squat variace na deadlift den.' },
      { id: 'floor-press-db', name: 'Floor Press s jednoroučkami (DB)', nameShort: 'Floor Press DB', category: 'accessory', targetSets: '3', targetReps: '3', targetWeight: '40–45 kg/ruka', rpe: '8', note: 'Jednorubní floor press — čistá síla z hrudi.' },
      { id: 'barbell-row', name: 'Barbell Row', nameShort: 'BB Row', category: 'accessory', targetSets: '3', targetReps: '5', targetWeight: '90–107.5 kg', rpe: '7–8', note: 'Záda, lats.' },
      { id: 'ab-wheel-dl', name: 'Ab Wheel / Hanging Leg Raise', nameShort: 'Core', category: 'core', targetSets: '3', targetReps: '10–12', note: 'BW. Core / břícho.' },
    ]),
  ],
};

const w10: Week = {
  number: 10, label: 'W10 – Intenzifikace', dateFrom: '2026-06-22', dateTo: '2026-06-28',
  phase: 'Fáze 3 – Intenzifikace', phaseKey: 'phase3',
  description: 'W10: Progrese +5 kg SQ, +2.5 BP, +7.5 DL. SQ 93 % 1RM, BP 92 %, DL 96 %. Doubles na top setu. Back-off ~93 % top setu.',
  days: [
    upperDay([
      { id: 'bench-ramp1', name: 'Bench Press – RAMP 1', nameShort: 'Bench R1', category: 'main', targetSets: '1', targetReps: '3', targetWeight: '100 kg (83 %)', rpe: '7–8', note: 'Ramp.', setType: 'ramp' },
      { id: 'bench-ramp2', name: 'Bench Press – RAMP 2', nameShort: 'Bench R2', category: 'main', targetSets: '1', targetReps: '2', targetWeight: '105 kg (88 %)', rpe: '8', note: 'Ramp.', setType: 'ramp' },
      { id: 'bench-top', name: 'Bench Press – TOP SET', nameShort: 'Bench TOP', category: 'main', targetSets: '1', targetReps: '2', targetWeight: '107.5 kg (90 %)', rpe: '9', note: 'VRCHOLNÁ SÉRIE.', setType: 'topset' },
      { id: 'bench-bo', name: 'Bench Press – BACK-OFF', nameShort: 'Bench BO', category: 'main', targetSets: '2', targetReps: '2', targetWeight: '102.5 kg (85 %)', rpe: '8', note: 'Back-off ~93 %.', setType: 'backoff' },
      { id: 'pin-press', name: 'Pin Press', nameShort: 'Pin Press', category: 'accessory', targetSets: '3', targetReps: '2', targetWeight: '95 kg', rpe: '8–9', note: 'Cílí start z prsu.' },
      { id: 'cable-row', name: 'Cable Row (kladka vsedě)', nameShort: 'Cable Row', category: 'accessory', targetSets: '3', targetReps: '8–10', targetWeight: 'Střední–těžká', rpe: '8', note: 'Záda, lats. Fatigue mgmt (Israetel s. 134).' },
      { id: 'tricep-pushdown', name: 'Tricep Pushdown', nameShort: 'Tricep', category: 'accessory', targetSets: '3', targetReps: '5', targetWeight: 'Střední', rpe: '7', note: 'Superset A1.', isSuperset: true, supersetWith: 'Face Pulls' },
      { id: 'face-pulls', name: 'Face Pulls', category: 'prevention', targetSets: '3', targetReps: '15–20', note: 'Lehká. Prehab. Superset A2.', isSuperset: true, supersetWith: 'Tricep Pushdown' },
    ]),
    tuesdayRest,
    wednesdayHiit(),
    lowerDay([
      { id: 'squat-ramp1', name: 'Back Squat – RAMP 1', nameShort: 'Squat R1', category: 'main', targetSets: '1', targetReps: '3', targetWeight: '152.5 kg (85 %)', rpe: '7–8', note: 'Rampovací série.', setType: 'ramp' },
      { id: 'squat-ramp2', name: 'Back Squat – RAMP 2', nameShort: 'Squat R2', category: 'main', targetSets: '1', targetReps: '2', targetWeight: '160 kg (89 %)', rpe: '8', note: 'Rampovací série.', setType: 'ramp' },
      { id: 'squat-top', name: 'Back Squat – TOP SET', nameShort: 'Squat TOP', category: 'main', targetSets: '1', targetReps: '2', targetWeight: '165 kg (92 %)', rpe: '9', note: 'VRCHOLNÁ SÉRIE. RPE 9 (1 RIR).', setType: 'topset' },
      { id: 'squat-bo', name: 'Back Squat – BACK-OFF', nameShort: 'Squat BO', category: 'main', targetSets: '2', targetReps: '2', targetWeight: '157.5 kg (88 %)', rpe: '8', note: 'Back-off ~93 % top setu.', setType: 'backoff' },
      { id: 'close-stance-squat', name: 'Close Stance Squat', nameShort: 'Close Squat', category: 'accessory', targetSets: '3', targetReps: '2', targetWeight: '120 kg',rpe: '8', note: 'Variace pro cílení slabin.' },
      { id: 'leg-press', name: 'Leg Press (stroj)', nameShort: 'Leg Press', category: 'accessory', targetSets: '3', targetReps: '8–10', targetWeight: 'Stroj — těžká', rpe: '7–8', note: 'Fatigue mgmt (Israetel s. 92): quad objem po těžkém squatu.' },
      { id: 'ghd', name: 'GHD Raise', category: 'core', targetSets: '3', targetReps: '6–8', note: 'BW+. Superset A1.', isSuperset: true, supersetWith: 'Pallof Press' },
      { id: 'pallof', name: 'Pallof Press', category: 'core', targetSets: '2', targetReps: '10/strana', note: 'Střední. Superset A2.', isSuperset: true, supersetWith: 'GHD Raise' },
    ]),
    fridayRun(10, 'Intervaly', '32 min', '10 min easy + 5×2 min hard/90s easy + 6 min easy. Zóna 2–4'),
    saturdayHiit(),
    fullBodyDay([
      { id: 'deadlift-ramp1', name: 'Deadlift – RAMP 1', nameShort: 'DL R1', category: 'main', targetSets: '1', targetReps: '3', targetWeight: '197.5 kg (88 %)', rpe: '7–8', note: 'Ramp.', setType: 'ramp' },
      { id: 'deadlift-ramp2', name: 'Deadlift – RAMP 2', nameShort: 'DL R2', category: 'main', targetSets: '1', targetReps: '2', targetWeight: '205 kg (91 %)', rpe: '8', note: 'Ramp.', setType: 'ramp' },
      { id: 'deadlift-top', name: 'Deadlift – TOP SET', nameShort: 'DL TOP', category: 'main', targetSets: '1', targetReps: '2', targetWeight: '210 kg (93 %)', rpe: '9', note: 'VRCHOLNÁ SÉRIE.', setType: 'topset' },
      { id: 'deadlift-bo', name: 'Deadlift – BACK-OFF', nameShort: 'DL BO', category: 'main', targetSets: '2', targetReps: '2', targetWeight: '202.5 kg (90 %)', rpe: '8', note: 'Back-off ~93 %.', setType: 'backoff' },
      { id: 'pause-squat', name: 'Pause Squat (2s)', nameShort: 'Pause Squat', category: 'accessory', targetSets: '3', targetReps: '2', targetWeight: '120 kg', rpe: '8', note: 'Squat variace na deadlift den.' },
      { id: 'floor-press-db', name: 'Floor Press s jednoroučkami (DB)', nameShort: 'Floor Press DB', category: 'accessory', targetSets: '3', targetReps: '2', targetWeight: '42.5–47.5 kg/ruka', rpe: '8', note: 'Jednorubní floor press — čistá síla z hrudi.' },
      { id: 'barbell-row', name: 'Barbell Row', nameShort: 'BB Row', category: 'accessory', targetSets: '3', targetReps: '4', targetWeight: '90–107.5 kg', rpe: '7–8', note: 'Záda, lats.' },
      { id: 'ab-wheel-dl', name: 'Ab Wheel / Hanging Leg Raise', nameShort: 'Core', category: 'core', targetSets: '3', targetReps: '10–12', note: 'BW. Core / břícho.' },
    ]),
  ],
};

const w11: Week = {
  number: 11, label: 'W11 – Intenzifikace', dateFrom: '2026-06-29', dateTo: '2026-07-05',
  phase: 'Fáze 3 – Intenzifikace', phaseKey: 'phase3',
  description: 'W11: DELOAD + mini-peak. SQ 86 % 1RM, BP 85 %, DL 88 %. Back-off ~93 % top setu. Regenerace před W12 peakingem.',
  days: [
    upperDay([
      { id: 'bench-ramp1', name: 'Bench Press – RAMP 1', nameShort: 'Bench R1', category: 'main', targetSets: '1', targetReps: '4', targetWeight: '102.5 kg (85 %)', rpe: '7–8', note: 'Ramp.', setType: 'ramp' },
      { id: 'bench-ramp2', name: 'Bench Press – RAMP 2', nameShort: 'Bench R2', category: 'main', targetSets: '1', targetReps: '3', targetWeight: '107.5 kg (90 %)', rpe: '8', note: 'Ramp.', setType: 'ramp' },
      { id: 'bench-top', name: 'Bench Press – TOP SET', nameShort: 'Bench TOP', category: 'main', targetSets: '1', targetReps: '3', targetWeight: '110 kg (92 %)', rpe: '9', note: 'VRCHOLNÁ SÉRIE.', setType: 'topset' },
      { id: 'bench-bo', name: 'Bench Press – BACK-OFF', nameShort: 'Bench BO', category: 'main', targetSets: '1', targetReps: '3', targetWeight: '102.5 kg (85 %)', rpe: '8', note: 'Back-off ~93 %.', setType: 'backoff' },
      { id: 'pin-press', name: 'Pin Press', nameShort: 'Pin Press', category: 'accessory', targetSets: '3', targetReps: '3', targetWeight: '97.5 kg', rpe: '8–9', note: 'Cílí start z prsu.' },
      { id: 'cable-row', name: 'Cable Row (kladka vsedě)', nameShort: 'Cable Row', category: 'accessory', targetSets: '3', targetReps: '8–10', targetWeight: 'Střední–těžká', rpe: '8', note: 'Záda, lats. Fatigue mgmt (Israetel s. 134).' },
      { id: 'tricep-pushdown', name: 'Tricep Pushdown', nameShort: 'Tricep', category: 'accessory', targetSets: '3', targetReps: '6', targetWeight: 'Střední', rpe: '7', note: 'Superset A1.', isSuperset: true, supersetWith: 'Face Pulls' },
      { id: 'face-pulls', name: 'Face Pulls', category: 'prevention', targetSets: '3', targetReps: '15–20', note: 'Lehká. Prehab. Superset A2.', isSuperset: true, supersetWith: 'Tricep Pushdown' },
    ]),
    tuesdayRest,
    wednesdayHiit(),
    lowerDay([
      { id: 'squat-ramp1', name: 'Back Squat – RAMP 1', nameShort: 'Squat R1', category: 'main', targetSets: '1', targetReps: '4', targetWeight: '155 kg (86 %)', rpe: '7–8', note: 'Rampovací série.', setType: 'ramp' },
      { id: 'squat-ramp2', name: 'Back Squat – RAMP 2', nameShort: 'Squat R2', category: 'main', targetSets: '1', targetReps: '3', targetWeight: '162.5 kg (90 %)', rpe: '8', note: 'Rampovací série.', setType: 'ramp' },
      { id: 'squat-top', name: 'Back Squat – TOP SET', nameShort: 'Squat TOP', category: 'main', targetSets: '1', targetReps: '3', targetWeight: '167.5 kg (93 %)', rpe: '9', note: 'VRCHOLNÁ SÉRIE. RPE 9 (1 RIR).', setType: 'topset' },
      { id: 'squat-bo', name: 'Back Squat – BACK-OFF', nameShort: 'Squat BO', category: 'main', targetSets: '1', targetReps: '3', targetWeight: '157.5 kg (88 %)', rpe: '8', note: 'Back-off ~93 % top setu.', setType: 'backoff' },
      { id: 'pause-squat', name: 'Pause Squat (2s)', nameShort: 'Pause Squat', category: 'accessory', targetSets: '3', targetReps: '3', targetWeight: '112.5 kg', rpe: '8', note: 'Variace pro cílení slabin.' },
      { id: 'leg-press', name: 'Leg Press (stroj)', nameShort: 'Leg Press', category: 'accessory', targetSets: '3', targetReps: '8–10', targetWeight: 'Stroj — těžká', rpe: '7–8', note: 'Fatigue mgmt (Israetel s. 92): quad objem po těžkém squatu.' },
      { id: 'ghd', name: 'GHD Raise', category: 'core', targetSets: '3', targetReps: '6–8', note: 'BW+. Superset A1.', isSuperset: true, supersetWith: 'Pallof Press' },
      { id: 'pallof', name: 'Pallof Press', category: 'core', targetSets: '2', targetReps: '10/strana', note: 'Střední. Superset A2.', isSuperset: true, supersetWith: 'GHD Raise' },
    ]),
    fridayRun(11, 'Tempo + intervaly', '35 min', '10 min easy + 10 min tempo + 3×1 min sprint/2 min + 5 min easy. Zóna 2–5'),
    saturdayHiit(),
    fullBodyDay([
      { id: 'deadlift-ramp1', name: 'Deadlift – RAMP 1', nameShort: 'DL R1', category: 'main', targetSets: '1', targetReps: '4', targetWeight: '202.5 kg (90 %)', rpe: '7–8', note: 'Ramp.', setType: 'ramp' },
      { id: 'deadlift-ramp2', name: 'Deadlift – RAMP 2', nameShort: 'DL R2', category: 'main', targetSets: '1', targetReps: '3', targetWeight: '210 kg (93 %)', rpe: '8', note: 'Ramp.', setType: 'ramp' },
      { id: 'deadlift-top', name: 'Deadlift – TOP SET', nameShort: 'DL TOP', category: 'main', targetSets: '1', targetReps: '3', targetWeight: '215 kg (96 %)', rpe: '9', note: 'VRCHOLNÁ SÉRIE.', setType: 'topset' },
      { id: 'deadlift-bo', name: 'Deadlift – BACK-OFF', nameShort: 'DL BO', category: 'main', targetSets: '1', targetReps: '3', targetWeight: '202.5 kg (90 %)', rpe: '8', note: 'Back-off ~93 %.', setType: 'backoff' },
       { id: 'pause-squat', name: 'Pause Squat (2s)', nameShort: 'Pause Squat', category: 'accessory', targetSets: '3', targetReps: '2', targetWeight: '120 kg', rpe: '8', note: 'Squat variace na deadlift den.' },
      { id: 'floor-press-db', name: 'Floor Press s jednoroučkami (DB)', nameShort: 'Floor Press DB', category: 'accessory', targetSets: '3', targetReps: '2', targetWeight: '45–47.5 kg/ruka', rpe: '8', note: 'Jednorubní floor press — čistá síla z hrudi.' },
      { id: 'barbell-row', name: 'Barbell Row', nameShort: 'BB Row', category: 'accessory', targetSets: '3', targetReps: '4', targetWeight: '90–107.5 kg', rpe: '7–8', note: 'Záda, lats.' },
      { id: 'ab-wheel-dl', name: 'Ab Wheel / Hanging Leg Raise', nameShort: 'Core', category: 'core', targetSets: '3', targetReps: '10–12', note: 'BW. Core / břícho.' },
    ]),
  ],
};

const w12: Week = {
  number: 12, label: 'W12 – Mini-deload', dateFrom: '2026-07-06', dateTo: '2026-07-12',
  phase: 'Fáze 3 – Mini-deload', phaseKey: 'deload', isDeload: true,
  description: 'W12: MINI-DELOAD před peakingem. SQ 86 % 1RM, BP 85 %, DL 88 %. Back-off ~93 % top setu. Regenerace před finální fází.',
  days: [
    upperDay([
      { id: 'bench-ramp1', name: 'Bench Press – RAMP 1', nameShort: 'Bench R1', category: 'main', targetSets: '1', targetReps: '4', targetWeight: '102.5 kg (85 %)', rpe: '7–8', note: 'Ramp.', setType: 'ramp' },
      { id: 'bench-ramp2', name: 'Bench Press – RAMP 2', nameShort: 'Bench R2', category: 'main', targetSets: '1', targetReps: '3', targetWeight: '107.5 kg (90 %)', rpe: '8', note: 'Ramp.', setType: 'ramp' },
      { id: 'bench-top', name: 'Bench Press – TOP SET', nameShort: 'Bench TOP', category: 'main', targetSets: '1', targetReps: '3', targetWeight: '110 kg (92 %)', rpe: '9', note: 'VRCHOLNÁ SÉRIE.', setType: 'topset' },
      { id: 'bench-bo', name: 'Bench Press – BACK-OFF', nameShort: 'Bench BO', category: 'main', targetSets: '1', targetReps: '3', targetWeight: '102.5 kg (85 %)', rpe: '8', note: 'Back-off ~93 %.', setType: 'backoff' },
      { id: 'pin-press', name: 'Pin Press', nameShort: 'Pin Press', category: 'accessory', targetSets: '3', targetReps: '3', targetWeight: '97.5 kg', rpe: '8–9', note: 'Cílí start z prsu.' },
      { id: 'cable-row', name: 'Cable Row (kladka vsedě)', nameShort: 'Cable Row', category: 'accessory', targetSets: '3', targetReps: '8–10', targetWeight: 'Střední–těžká', rpe: '8', note: 'Záda, lats. Fatigue mgmt (Israetel s. 134).' },
      { id: 'tricep-pushdown', name: 'Tricep Pushdown', nameShort: 'Tricep', category: 'accessory', targetSets: '3', targetReps: '6', targetWeight: 'Střední', rpe: '7', note: 'Superset A1.', isSuperset: true, supersetWith: 'Face Pulls' },
      { id: 'face-pulls', name: 'Face Pulls', category: 'prevention', targetSets: '3', targetReps: '15–20', note: 'Lehká. Prehab. Superset A2.', isSuperset: true, supersetWith: 'Tricep Pushdown' },
    ]),
    tuesdayRest,
    wednesdayHiit(),
    lowerDay([
      { id: 'squat-ramp1', name: 'Back Squat – RAMP 1', nameShort: 'Squat R1', category: 'main', targetSets: '1', targetReps: '4', targetWeight: '155 kg (86 %)', rpe: '7–8', note: 'Rampovací série.', setType: 'ramp' },
      { id: 'squat-ramp2', name: 'Back Squat – RAMP 2', nameShort: 'Squat R2', category: 'main', targetSets: '1', targetReps: '3', targetWeight: '162.5 kg (90 %)', rpe: '8', note: 'Rampovací série.', setType: 'ramp' },
      { id: 'squat-top', name: 'Back Squat – TOP SET', nameShort: 'Squat TOP', category: 'main', targetSets: '1', targetReps: '3', targetWeight: '167.5 kg (93 %)', rpe: '9', note: 'VRCHOLNÁ SÉRIE. RPE 9 (1 RIR).', setType: 'topset' },
      { id: 'squat-bo', name: 'Back Squat – BACK-OFF', nameShort: 'Squat BO', category: 'main', targetSets: '1', targetReps: '3', targetWeight: '157.5 kg (88 %)', rpe: '8', note: 'Back-off ~93 % top setu.', setType: 'backoff' },
      { id: 'pause-squat', name: 'Pause Squat (2s)', nameShort: 'Pause Squat', category: 'accessory', targetSets: '3', targetReps: '3', targetWeight: '112.5 kg', rpe: '8', note: 'Variace pro cílení slabin.' },
      { id: 'leg-press', name: 'Leg Press (stroj)', nameShort: 'Leg Press', category: 'accessory', targetSets: '3', targetReps: '8–10', targetWeight: 'Stroj — těžká', rpe: '7–8', note: 'Fatigue mgmt (Israetel s. 92): quad objem po těžkém squatu.' },
      { id: 'ghd', name: 'GHD Raise', category: 'core', targetSets: '3', targetReps: '6–8', note: 'BW+. Superset A1.', isSuperset: true, supersetWith: 'Pallof Press' },
      { id: 'pallof', name: 'Pallof Press', category: 'core', targetSets: '2', targetReps: '10/strana', note: 'Střední. Superset A2.', isSuperset: true, supersetWith: 'GHD Raise' },
    ]),
    fridayRun(12, 'Easy run', '25 min', 'Zóna 2 (mini-deload – lehce)'),
    saturdayHiit(),
    fullBodyDay([
      { id: 'deadlift-ramp1', name: 'Deadlift – RAMP 1', nameShort: 'DL R1', category: 'main', targetSets: '1', targetReps: '4', targetWeight: '202.5 kg (90 %)', rpe: '7–8', note: 'Ramp.', setType: 'ramp' },
      { id: 'deadlift-ramp2', name: 'Deadlift – RAMP 2', nameShort: 'DL R2', category: 'main', targetSets: '1', targetReps: '3', targetWeight: '210 kg (93 %)', rpe: '8', note: 'Ramp.', setType: 'ramp' },
      { id: 'deadlift-top', name: 'Deadlift – TOP SET', nameShort: 'DL TOP', category: 'main', targetSets: '1', targetReps: '3', targetWeight: '215 kg (96 %)', rpe: '9', note: 'VRCHOLNÁ SÉRIE.', setType: 'topset' },
      { id: 'deadlift-bo', name: 'Deadlift – BACK-OFF', nameShort: 'DL BO', category: 'main', targetSets: '1', targetReps: '3', targetWeight: '202.5 kg (90 %)', rpe: '8', note: 'Back-off ~93 %.', setType: 'backoff' },
      { id: 'pause-squat', name: 'Pause Squat (2s)', nameShort: 'Pause Squat', category: 'accessory', targetSets: '3', targetReps: '3', targetWeight: '112.5 kg', rpe: '8', note: 'Squat variace na deadlift den.' },
      { id: 'floor-press-db', name: 'Floor Press s jednoroučkami (DB)', nameShort: 'Floor Press DB', category: 'accessory', targetSets: '3', targetReps: '3', targetWeight: '30–35 kg/ruka', rpe: '7–8', note: 'Jednorubní floor press — čistá síla z hrudi.' },
      { id: 'barbell-row', name: 'Barbell Row', nameShort: 'BB Row', category: 'accessory', targetSets: '3', targetReps: '5', targetWeight: '90–107.5 kg', rpe: '7–8', note: 'Záda, lats.' },
      { id: 'ab-wheel-dl', name: 'Ab Wheel', nameShort: 'Core', category: 'core', targetSets: '2', targetReps: '10', note: 'BW. Břícho.' },
    ]),
  ],
};

// ============================================================
// FÁZE 4: PEAKING (W13–16) – 7.7.–3.8.2026
// Intenzita 90–100% 1RM | Metoda max. úsilí | Taper
// Zatsiorského dvou-faktorový model: únava odezní, fitness zůstane
// ============================================================

const w13: Week = {
  number: 13, label: 'W13 – Peaking', dateFrom: '2026-07-13', dateTo: '2026-07-19',
  phase: 'Fáze 4 – Peaking', phaseKey: 'phase4',
  description: 'W13: Vstup do peakingu. Singles na 87.5–94.5 % 1RM. SQ 157.5/165/170 kg, BP 105/110/112.5 kg, DL 200/207.5/212.5 kg. Minimální doplňkový objem.',
  days: [
    upperDay([
      { id: 'bench-set1', name: 'Bench Press – SET 1', nameShort: 'Bench S1', category: 'main', targetSets: '1', targetReps: '2', targetWeight: '105 kg (87.5 %)', rpe: '7–8', note: 'Rozc vičení.', setType: 'ramp' },
      { id: 'bench-set2', name: 'Bench Press – SET 2', nameShort: 'Bench S2', category: 'main', targetSets: '1', targetReps: '1', targetWeight: '110 kg (91.5 %)', rpe: '8', note: 'Těžký singl.', setType: 'topset' },
      { id: 'bench-set3', name: 'Bench Press – SET 3', nameShort: 'Bench S3', category: 'main', targetSets: '1', targetReps: '1', targetWeight: '112.5 kg (93.8 %)', rpe: '8–9', note: 'Finální singl.', setType: 'topset' },
      { id: 'spoto', name: 'Spoto Press (2–3 cm)', nameShort: 'Spoto Press', category: 'accessory', targetSets: '3', targetReps: '3', targetWeight: '97.5 kg', rpe: '8', note: 'Cílí start z prsu.' },
      { id: 'lat-pulldown', name: 'Lat Pulldown (stroj)', nameShort: 'Lat Pulldown', category: 'accessory', targetSets: '3', targetReps: '8', targetWeight: 'Těžká', rpe: '7–8', note: 'Lats.' },
      { id: 'face-pulls', name: 'Face Pulls', category: 'prevention', targetSets: '3', targetReps: '15', note: 'Lehká. Prehab.' },
    ]),
    tuesdayRest,
    wednesdayHiit(),
    lowerDay([
      { id: 'squat-set1', name: 'Back Squat – SET 1', nameShort: 'Squat S1', category: 'main', targetSets: '1', targetReps: '2', targetWeight: '157.5 kg (87.5 %)', rpe: '7–8', note: 'Rozc vičení na těžké váhy.', setType: 'ramp' },
      { id: 'squat-set2', name: 'Back Squat – SET 2', nameShort: 'Squat S2', category: 'main', targetSets: '1', targetReps: '1', targetWeight: '165 kg (91.5 %)', rpe: '8', note: 'Těžký singl.', setType: 'topset' },
      { id: 'squat-set3', name: 'Back Squat – SET 3', nameShort: 'Squat S3', category: 'main', targetSets: '1', targetReps: '1', targetWeight: '170 kg (94.5 %)', rpe: '8–9', note: 'Finální singl. Stop zde.', setType: 'topset' },
      { id: 'pause-squat', name: 'Pause Squat (2s)', nameShort: 'Pause Squat', category: 'accessory', targetSets: '3', targetReps: '3', targetWeight: '120 kg', rpe: '7–8', note: 'Technická práce.' },
      { id: 'leg-press', name: 'Leg Press (stroj)', nameShort: 'Leg Press', category: 'accessory', targetSets: '3', targetReps: '10', targetWeight: 'Těžká', rpe: '7–8', note: 'Objemová pojistka.' },
      { id: 'ghd', name: 'GHD Raise', category: 'core', targetSets: '3', targetReps: '8', note: 'BW. Hamstringy.' },
    ]),
    fridayRun(13, 'Easy run', '25 min', 'Zóna 2 (šetři energii)'),
    saturdayHiit(),
    fullBodyDay([
      { id: 'deadlift-set1', name: 'Deadlift – SET 1', nameShort: 'DL S1', category: 'main', targetSets: '1', targetReps: '2', targetWeight: '200 kg (88.9 %)', rpe: '7–8', note: 'Rozc vičení.', setType: 'ramp' },
      { id: 'deadlift-set2', name: 'Deadlift – SET 2', nameShort: 'DL S2', category: 'main', targetSets: '1', targetReps: '1', targetWeight: '207.5 kg (92.2 %)', rpe: '8', note: 'Těžký singl.', setType: 'topset' },
      { id: 'deadlift-set3', name: 'Deadlift – SET 3', nameShort: 'DL S3', category: 'main', targetSets: '1', targetReps: '1', targetWeight: '212.5 kg (94.4 %)', rpe: '8–9', note: 'Finální singl.', setType: 'topset' },
      { id: 'floor-press-db', name: 'Floor Press s jednoroučkami (DB)', nameShort: 'Floor Press DB', category: 'accessory', targetSets: '3', targetReps: '3', targetWeight: '30–35 kg/ruka', rpe: '7–8', note: 'Jednorubní floor press — čistá síla z hrudi.' },
      { id: 'barbell-row', name: 'Barbell Row', nameShort: 'BB Row', category: 'accessory', targetSets: '3', targetReps: '6', targetWeight: '90–100 kg', rpe: '7–8', note: 'Záda.' },
      { id: 'nordic-curls', name: 'Nordic Curls', category: 'prevention', targetSets: '3', targetReps: '5', note: 'BW. Prehab.' },
      { id: 'ab-wheel-dl', name: 'Ab Wheel', nameShort: 'Core', category: 'core', targetSets: '3', targetReps: '10', note: 'BW. Břícho.' },
    ]),
  ],
};

const w14: Week = {
  number: 14, label: 'W14 – Peaking', dateFrom: '2026-07-20', dateTo: '2026-07-26',
  phase: 'Fáze 4 – Peaking', phaseKey: 'phase4',
  description: 'W14: Near-max týden. SQ 177.5 kg (98.6 %), BP 117.5 kg (97.9 %), DL 222.5 kg (98.9 %). Progresivní singles. Metoda max. úsílí (Zatsiorsky s.81).',
  days: [
    upperDay([
      { id: 'bench-set1', name: 'Bench Press – SET 1', nameShort: 'Bench S1', category: 'main', targetSets: '1', targetReps: '2', targetWeight: '110 kg (91.7 %)', rpe: '7–8', note: 'Rozc vičení.', setType: 'ramp' },
      { id: 'bench-set2', name: 'Bench Press – SET 2', nameShort: 'Bench S2', category: 'main', targetSets: '1', targetReps: '1', targetWeight: '115 kg (95.8 %)', rpe: '8', note: 'Těžký singl.', setType: 'topset' },
      { id: 'bench-set3', name: 'Bench Press – SET 3 / Near-max', nameShort: 'Bench NM', category: 'main', targetSets: '1', targetReps: '1', targetWeight: '117.5 kg (97.9 %)', rpe: '8–9', note: 'Near-max singl. Plný setup!', setType: 'topset' },
      { id: 'face-pulls', name: 'Face Pulls', category: 'prevention', targetSets: '3', targetReps: '15', note: 'Lehká. Prehab.' },
    ]),
    tuesdayRest,
    wednesdayHiit(),
    lowerDay([
      { id: 'squat-set1', name: 'Back Squat – SET 1', nameShort: 'Squat S1', category: 'main', targetSets: '1', targetReps: '2', targetWeight: '157.5 kg (87.5 %)', rpe: '7–8', note: 'Rozc vičení na těžké váhy.', setType: 'ramp' },
      { id: 'squat-set2', name: 'Back Squat – SET 2', nameShort: 'Squat S2', category: 'main', targetSets: '1', targetReps: '1', targetWeight: '170 kg (94.5 %)', rpe: '8', note: 'Těžký singl.', setType: 'topset' },
      { id: 'squat-set3', name: 'Back Squat – SET 3 / Near-max', nameShort: 'Squat NM', category: 'main', targetSets: '1', targetReps: '1', targetWeight: '177.5 kg (98.6 %)', rpe: '8–9', note: 'Near-max singl. Pokud RPE 9.5+ → zastav!', setType: 'topset' },
      { id: 'pause-squat', name: 'Pause Squat (2s)', nameShort: 'Pause Squat', category: 'accessory', targetSets: '2', targetReps: '3', targetWeight: '122.5 kg', rpe: '7–8', note: 'Technická práce.' },
      { id: 'leg-press', name: 'Leg Press (stroj)', nameShort: 'Leg Press', category: 'accessory', targetSets: '2', targetReps: '8', targetWeight: 'Střední–těžká', rpe: '7–8', note: 'Objemová pojišťka.' },
      { id: 'ab-wheel-dl', name: 'Ab Wheel', nameShort: 'Core', category: 'core', targetSets: '2', targetReps: '10', note: 'BW. Břícho.' },
    ]),
    fridayRun(14, 'Easy run', '20 min', 'Zóna 1–2 (velmi lehce)'),
    saturdayHiit(),
    fullBodyDay([
      { id: 'deadlift-set1', name: 'Deadlift – SET 1', nameShort: 'DL S1', category: 'main', targetSets: '1', targetReps: '2', targetWeight: '210 kg (93.3 %)', rpe: '7–8', note: 'Rozc vičení.', setType: 'ramp' },
      { id: 'deadlift-set2', name: 'Deadlift – SET 2', nameShort: 'DL S2', category: 'main', targetSets: '1', targetReps: '1', targetWeight: '217.5 kg (96.7 %)', rpe: '8', note: 'Těžký singl.', setType: 'topset' },
      { id: 'deadlift-set3', name: 'Deadlift – SET 3 / Near-max', nameShort: 'DL NM', category: 'main', targetSets: '1', targetReps: '1', targetWeight: '222.5 kg (98.9 %)', rpe: '8–9', note: 'Near-max singl. Poslední těžký DL trénink!', setType: 'topset' },
      { id: 'barbell-row', name: 'Barbell Row', nameShort: 'BB Row', category: 'accessory', targetSets: '2', targetReps: '6', targetWeight: '95 kg', rpe: '7–8', note: 'Záda.' },
      { id: 'nordic-curls', name: 'Nordic Curls', category: 'prevention', targetSets: '2', targetReps: '5', note: 'BW. Prehab.' },
      { id: 'ab-wheel-dl', name: 'Ab Wheel', nameShort: 'Core', category: 'core', targetSets: '2', targetReps: '10', note: 'BW. Břícho.' },
    ]),
  ],
};

const w15: Week = {
  number: 15, label: 'W15 – TAPER', dateFrom: '2026-07-27', dateTo: '2026-08-02',
  phase: 'Fáze 4 – Taper', phaseKey: 'phase4', isDeload: true,
  description: 'TAPER. Drastické snížení objemu – Zatsiorského dvou-faktorový model: únava odezní, fitness zůstane → supercompensace. Žádný běh (Viada). Spánek 8–9 h.',
  days: [
    upperDay([
      { id: 'bench', name: 'Bench Press – RAMP', nameShort: 'Bench RAMP', category: 'main', targetSets: '2', targetReps: '3', targetWeight: '87.5 kg', rpe: '6', note: 'Lehká příprava.', setType: 'ramp' },
      { id: 'bench-top', name: 'Bench Press – OPENER', nameShort: 'Bench OPENER', category: 'main', targetSets: '2', targetReps: '2', targetWeight: '97.5 kg', rpe: '6–7', note: 'Opener váha.', setType: 'topset' },
      { id: 'face-pulls', name: 'Face Pulls', category: 'prevention', targetSets: '2', targetReps: '15', note: 'Lehká. Prehab.' },
    ]),
    tuesdayRest,
    wednesdayHiit(),
    { key: 'thursday', label: 'Čtvrtek', labelShort: 'Čt', type: 'rest', description: 'VOLNO – Žádný běh (Viada). Energie do peakingu.', exercises: [] },
    saturdayHiit(),
    fullBodyDay([
      { id: 'deadlift', name: 'Deadlift – RAMP', nameShort: 'DL RAMP', category: 'main', targetSets: '2', targetReps: '2', targetWeight: '157.5 kg', rpe: '6', note: 'Lehká příprava.', setType: 'ramp' },
      { id: 'deadlift-top', name: 'Deadlift – OPENER', nameShort: 'DL OPENER', category: 'main', targetSets: '2', targetReps: '1', targetWeight: '185 kg', rpe: '6–7', note: 'Opener váha.', setType: 'topset' },
    ]),
  ],
};

const w16: Week = {
  number: 16, label: 'W16 – TEST MAXIM', dateFrom: '2026-08-03', dateTo: '2026-08-09',
  phase: 'Fáze 4 – Test maxim', phaseKey: 'phase4',
  description: 'TESTOVACÍ TÝDEN. Po: Squat max (cíl 190 kg). St: Bench max (cíl 130 kg). Pá: Deadlift max (cíl 235 kg). Warm-up dle Zatsiorského: tyč→30%→50%→65%→78%→87%→opener→second→MAX. Min. 3 min pauza mezi pokusy.',
  days: [
    tuesdayRest,
    {
      key: 'wednesday', label: 'Středa', labelShort: 'St', type: 'upper',
      description: 'BENCH PRESS MAX TEST – Horschig aktivace → progresivní série dle Zatsiorského.',
      warmup: 'Scapular push-ups 2×10 + band pull-aparts 2×15 → tyč→30%→50%→68%→80%→88%→opener→second→MAX',
      exercises: [
        { id: 'bench', name: 'Bench Press – WARM-UP 1', nameShort: 'Bench WU1', category: 'main', targetSets: '1', targetReps: '10', targetWeight: '35 kg', rpe: '–', note: '~30% – Rozehřátí ramen.', setType: 'ramp' },
        { id: 'bench-wu2', name: 'Bench Press – WARM-UP 2', nameShort: 'Bench WU2', category: 'main', targetSets: '1', targetReps: '5', targetWeight: '60 kg', rpe: '–', note: '~50% – Aktivace.', setType: 'ramp' },
        { id: 'bench-wu3', name: 'Bench Press – WARM-UP 3', nameShort: 'Bench WU3', category: 'main', targetSets: '1', targetReps: '3', targetWeight: '82.5 kg', rpe: '–', note: '~68% – Setup drill.', setType: 'ramp' },
        { id: 'bench-wu4', name: 'Bench Press – WARM-UP 4', nameShort: 'Bench WU4', category: 'main', targetSets: '1', targetReps: '1', targetWeight: '95 kg', rpe: '–', note: '~80% – CNS.', setType: 'ramp' },
        { id: 'bench-wu5', name: 'Bench Press – WARM-UP 5', nameShort: 'Bench WU5', category: 'main', targetSets: '1', targetReps: '1', targetWeight: '105 kg', rpe: '–', note: '~88% – Poslední single.', setType: 'ramp' },
        { id: 'bench-top', name: 'Bench Press – OPENER', nameShort: 'Bench OPENER', category: 'main', targetSets: '1', targetReps: '1', targetWeight: '107.5 kg', rpe: '~7', note: 'Jistota. ~90%.', setType: 'topset' },
        { id: 'bench-2nd', name: 'Bench Press – 2. POKUS', nameShort: 'Bench 2nd', category: 'main', targetSets: '1', targetReps: '1', targetWeight: '120 kg', rpe: '~8.5', note: '~95%. Pokud letí → max.', setType: 'topset' },
        { id: 'bench-max', name: 'Bench Press – MAX', nameShort: 'Bench MAX', category: 'main', targetSets: '1', targetReps: '1', targetWeight: '130 kg', rpe: 'MAX', note: 'CÍL: 130 kg! Pokud 2. pokus těžký → 127.5 kg.', setType: 'topset' },
      ],
    },
    { key: 'thursday', label: 'Čtvrtek', labelShort: 'Čt', type: 'rest', description: 'VOLNO – Regenerace před deadliftem.', exercises: [] },
    {
      key: 'friday', label: 'Pátek', labelShort: 'Pá', type: 'fullbody',
      description: 'DEADLIFT MAX TEST – Horschig aktivace → progresivní série dle Zatsiorského.',
      warmup: 'Glute bridges 2×10 + band walks 2×12 → tyč→25%→45%→60%→75%→85%→opener→second→MAX',
      exercises: [
        { id: 'deadlift', name: 'Deadlift – WARM-UP 1', nameShort: 'DL WU1', category: 'main', targetSets: '1', targetReps: '8', targetWeight: '55 kg', rpe: '–', note: '~25% – Rozehřátí.', setType: 'ramp' },
        { id: 'deadlift-wu2', name: 'Deadlift – WARM-UP 2', nameShort: 'DL WU2', category: 'main', targetSets: '1', targetReps: '5', targetWeight: '100 kg', rpe: '–', note: '~45% – Aktivace.', setType: 'ramp' },
        { id: 'deadlift-wu3', name: 'Deadlift – WARM-UP 3', nameShort: 'DL WU3', category: 'main', targetSets: '1', targetReps: '3', targetWeight: '135 kg', rpe: '–', note: '~60% – Groove.', setType: 'ramp' },
        { id: 'deadlift-wu4', name: 'Deadlift – WARM-UP 4', nameShort: 'DL WU4', category: 'main', targetSets: '1', targetReps: '2', targetWeight: '170 kg', rpe: '–', note: '~75% – CNS.', setType: 'ramp' },
        { id: 'deadlift-wu5', name: 'Deadlift – WARM-UP 5', nameShort: 'DL WU5', category: 'main', targetSets: '1', targetReps: '1', targetWeight: '190 kg', rpe: '–', note: '~85% – Poslední single.', setType: 'ramp' },
        { id: 'deadlift-top', name: 'Deadlift – OPENER', nameShort: 'DL OPENER', category: 'main', targetSets: '1', targetReps: '1', targetWeight: '202.5 kg', rpe: '~7', note: 'Jistota. ~90%.', setType: 'topset' },
        { id: 'deadlift-2nd', name: 'Deadlift – 2. POKUS', nameShort: 'DL 2nd', category: 'main', targetSets: '1', targetReps: '1', targetWeight: '217.5 kg', rpe: '~8.5', note: '~95%. Pokud hladký → max.', setType: 'topset' },
        { id: 'deadlift-max', name: 'Deadlift – MAX', nameShort: 'DL MAX', category: 'main', targetSets: '1', targetReps: '1', targetWeight: '235 kg', rpe: 'MAX', note: 'CÍL: 235 kg! Pokud 2. pokus těžký → 232.5 kg.', setType: 'topset' },
      ],
    },
    saturdayHiit(),
  ],
};

// ============================================================
// FULL PLAN EXPORT
// ============================================================
// LEGACY (starý 16týdenní v4 plán) – ponecháno POUZE pro odvození historie W1–W14 v recoveryData.ts
export const LEGACY_PLAN_WEEKS: Week[] = [w1, w2, w3, w4, w5, w6, w7, w8, w9, w10, w11, w12, w13, w14, w15, w16];

// ============================================================

// NOVÝ PLÁN – PODZIM 2026 (v5.3) | 13 týdnů | Po bench · Čt mrtvý tah · Ne dřep

// Split: Po Upper(bench) · Út volno · St běh + HIIT · Čt Full(mrtvý tah) · Pá volno · So HIIT · Ne Lower(dřep)

// ============================================================

function npStrength(dm: [string,string,string,'lower'|'upper'|'fullbody',string], exercises: Exercise[]): WorkoutDay {
  return { key: dm[0], label: dm[1], labelShort: dm[2], type: dm[3], description: dm[4], warmup: WARMUP_PROTOCOL, exercises };
}
const NP_DREP: [string,string,string,'lower'|'upper'|'fullbody',string] = ['sunday','Neděle','Ne','lower','DŘEP – nohy, silový důraz. Dřep vlnou + sekundární dřep + rotující leg cvik + core. Den po sobotní HIIT lekci: první série ber jako rozcvičku a při nízkém readiness uber z doplňků.'];
const NP_BENCH: [string,string,string,'lower'|'upper'|'fullbody',string] = ['monday','Pondělí','Po','upper','BENCH – tlak. Bench vlnou + variace na prsa + triceps (bez dipů) + pull-up (biceps) + biceps + core. Horní půlka, takže včerejší dřep nevadí.'];
const NP_DREP_PO: [string,string,string,'lower'|'upper'|'fullbody',string] = ['monday','Pondělí','Po','lower','DŘEP – nohy (od 14. 12. v pondělí). Dřep vlnou + sekundární dřep + leg press + core. 3 dny před tahem, ten drž čerstvý.'];
const NP_BENCH_NE: [string,string,string,'lower'|'upper'|'fullbody',string] = ['sunday','Neděle','Ne','upper','PŘIPOMÍNKA: VEZMI SI BOTY NA BENCH. BENCH – tlak (od 20. 12. v neděli). Bench vlnou + variace na prsa + triceps (bez dipů) + pull-up (biceps) + biceps + core. Den po sobotní HIIT – horní půlka, nohy nevadí.'];
const NP_TAH: [string,string,string,'lower'|'upper'|'fullbody',string] = ['thursday','Čtvrtek','Čt','fullbody','MRTVÝ TAH – tah/posterior. Tah vlnou + veslování + pull-up (záda) + biceps + hamstringy + core. 4 dny po nedělním dřepu.'];
const npWedHiit = (): WorkoutDay => ({ key: 'wednesday', label: 'Středa', labelShort: 'St', type: 'hiit', description: 'Ráno BĚH podle běžeckého plánu, večer HIIT – skupinová lekce. Den před tahem: ranní běh drž kontrolovaně, ždímačka je HIIT.', exercises: [{ id: 'hiit-wed', name: 'HIIT – Skupinová lekce', nameShort: 'HIIT', category: 'run', targetSets: '1', targetReps: '~45–60 min', note: 'Po: rychlé sacharidy okamžitě (AMPK/mTOR interference).' }] });
const npSatHiit = (): WorkoutDay => ({ key: 'saturday', label: 'Sobota', labelShort: 'So', type: 'hiit', description: 'HIIT – skupinová lekce. Pevná lekce, 2 dny po tahu a den před nedělním dřepem. Když nevyjde, přepni na běh: volný běh v Z2 podle plánu.', exercises: [{ id: 'hiit-sat', name: 'HIIT – Skupinová lekce', nameShort: 'HIIT', category: 'run', targetSets: '1', targetReps: '~45–60 min', note: 'Regenerace zadního řetězce.' }] });
const npTueRest = (): WorkoutDay => ({ key: 'tuesday', label: 'Úterý', labelShort: 'Út', type: 'rest', description: 'VOLNO – plná regenerace. Spánek, výživa, mobilita. Pevné volno, nepřesouvat.', exercises: [] });
const npFriRest = (): WorkoutDay => ({ key: 'friday', label: 'Pátek', labelShort: 'Pá', type: 'rest', description: 'VOLNO – regenerace mezi tahem a So lekcí. Žádný běh navíc.', exercises: [] });

const np1: Week = {
  number: 1, label: 'W1 – Akumulace', dateFrom: '2026-08-31', dateTo: '2026-09-06',
  phase: 'Blok A — Akumulace', phaseKey: 'phase1',
  description: 'Reacklimatizace, znovunastavení vah po restartu. Objem 8/6 op., jedna těžká overload expozice.',
  days: [
    npStrength(NP_DREP, [
      { id: 'squat', name: 'Back Squat (Low Bar)', nameShort: 'Back Squat', category: 'main', setPlan: [{ label: 'Objemová', weight: '145', reps: '8', rpe: '7-8' }, { label: 'OVERLOAD', weight: '162.5', reps: '3', rpe: '8' }, { label: 'Back-off', weight: '152.5', reps: '6', rpe: '7-8' }, { label: 'Back-off', weight: '152.5', reps: '6', rpe: '7-8' }], targetSets: '4', targetReps: '8/3/6/6', targetWeight: '145/162.5/152.5/152.5 kg', rpe: '7-8', note: 'Vlna (zapiš top/overload sérii): Objemová 145×8 → OVERLOAD 162.5×3 → Back-off 152.5×6 → Back-off 152.5×6' },
      { id: 'pause-squat', name: 'Pauzový dřep (2 s) — variace (na díru (2 s pauza dole))', category: 'accessory', targetSets: '3', targetReps: '5', targetWeight: '132.5', note: 'Tvá 5.–7. „hlavní“ série na dřep. Sticking point.' },
      { id: 'bulgarian', name: 'Bulharský dřep (činky)', category: 'accessory', targetSets: '3', targetReps: '8–10/nohu', targetWeight: '2× činka střední', note: 'unilaterální quad + hýždě. Rotuje po blocích. Nízký–střední objem – nohy šetříme; když je readiness nízký, tenhle slot ubereš první.' },
      { id: 'ab-wheel', name: 'Ab wheel / hanging leg raise', category: 'core', targetSets: '3', targetReps: '10–12', note: 'Břicho.' },
      { id: 'pallof', name: 'Pallof press (anti-rotace)', category: 'core', targetSets: '2', targetReps: '10/str.', targetWeight: 'lehká', note: 'Core stabilita, nízká únava.' },
    ]),
    npStrength(NP_BENCH, [
      { id: 'bench', name: 'Bench Press (Comp.)', nameShort: 'Bench Press', category: 'main', setPlan: [{ label: 'Objemová', weight: '100', reps: '8', rpe: '7-8' }, { label: 'OVERLOAD', weight: '112.5', reps: '3', rpe: '8' }, { label: 'Back-off', weight: '105', reps: '6', rpe: '7-8' }, { label: 'Back-off', weight: '105', reps: '6', rpe: '7-8' }], targetSets: '4', targetReps: '8/3/6/6', targetWeight: '100/112.5/105/105 kg', rpe: '7-8', note: 'Vlna (zapiš top/overload sérii): Objemová 100×8 → OVERLOAD 112.5×3 → Back-off 105×6 → Back-off 105×6' },
      { id: 'spoto', name: 'Spoto press (2–3 cm nad hrudí) — variace na start z prsu', category: 'accessory', targetSets: '3', targetReps: '6', targetWeight: '100', note: 'Cílí slabinu (tlak z prsu). Bez odrazu. Rotuje po blocích.' },
      { id: 'triceps-pushdown', name: 'Triceps pushdown (kladka)', category: 'isolation', targetSets: '3', targetReps: '10–12', targetWeight: 'střední', note: 'Náhrada dipů – loketní izolace, šetří ramena. Rotuje po blocích.' },
      { id: 'pullup', name: 'Weighted pull-up (podhmat úzko – BICEPS)', category: 'accessory', targetSets: '3', targetReps: '8', note: 'Tvůj pull-up #1 – biceps varianta. Každý push den. Úchop rotuje.' },
      { id: 'bicep-curl', name: 'Bicepsový zdvih (jednoručky (supinace))', category: 'isolation', targetSets: '3', targetReps: '10–12', targetWeight: 'střední', note: 'Biceps. Varianta rotuje.' },
      { id: 'face-pulls', name: 'Face pull (jen objemový týden)', category: 'prevention', targetSets: '3', targetReps: '15–20', targetWeight: 'lehká', note: 'Zdraví ramen – nahrazuje objem, co dřív dělaly dipy.' },
      { id: 'ab-wheel', name: 'Ab wheel / hanging leg raise', category: 'core', targetSets: '3', targetReps: '10–12', note: 'Břicho.' },
    ]),
    npWedHiit(),
    npTueRest(),
    npStrength(NP_TAH, [
      { id: 'deadlift', name: 'Deadlift (Konvenční)', nameShort: 'Deadlift', category: 'main', setPlan: [{ label: 'Objemová', weight: '180', reps: '8', rpe: '7-8' }, { label: 'OVERLOAD', weight: '202.5', reps: '3', rpe: '8' }, { label: 'Back-off', weight: '190', reps: '6', rpe: '7-8' }], targetSets: '3', targetReps: '8/3/6', targetWeight: '180/202.5/190 kg', rpe: '7-8', note: 'Vlna (zapiš top/overload sérii): Objemová 180×8 → OVERLOAD 202.5×3 → Back-off 190×6' },
      { id: 'db-row', name: 'Bent-over dumbbell row (jednoručky v předklonu) — silná záda = silný tah', category: 'accessory', targetSets: '3', targetReps: '8–10', targetWeight: '40', note: 'Váha je NA JEDNU jednoručku, v každé ruce jedna. Půlka bývalé osy. Hlavní stavitel zad. Rotuje po blocích.' },
      { id: 'pullup-back', name: 'Weighted pull-up (nadhmat široko – ZÁDA)', category: 'accessory', targetSets: '3', targetReps: '8', note: 'Tvůj pull-up #2 – zádová varianta. Každý pull den. Úchop rotuje.' },
      { id: 'bicep-curl-2', name: 'Bicepsový zdvih (kladívkový (hammer)) — 2. expozice', category: 'isolation', targetSets: '3', targetReps: '8–10', targetWeight: 'střední', note: 'Biceps podruhé v týdnu. Varianta rotuje.' },
      { id: 'ab-wheel-dl', name: 'Ab wheel / hanging leg raise', category: 'core', targetSets: '3', targetReps: '10–12', note: 'Břicho.' },
    ]),
    npSatHiit(),
    npFriRest(),
  ],
};

const np2: Week = {
  number: 2, label: 'W2 – Akumulace', dateFrom: '2026-09-07', dateTo: '2026-09-13',
  phase: 'Blok A — Akumulace', phaseKey: 'phase1',
  description: 'Double progression – přidat opakování/váhu. Overload dvojka.',
  days: [
    npStrength(NP_DREP, [
      { id: 'squat', name: 'Back Squat (Low Bar)', nameShort: 'Back Squat', category: 'main', setPlan: [{ label: 'Objemová', weight: '147.5', reps: '8', rpe: '8' }, { label: 'OVERLOAD', weight: '167.5', reps: '2', rpe: '8' }, { label: 'Back-off', weight: '152.5', reps: '6', rpe: '8' }, { label: 'Back-off', weight: '152.5', reps: '5', rpe: '8' }], targetSets: '4', targetReps: '8/2/6/5', targetWeight: '147.5/167.5/152.5/152.5 kg', rpe: '8', note: 'Vlna (zapiš top/overload sérii): Objemová 147.5×8 → OVERLOAD 167.5×2 → Back-off 152.5×6 → Back-off 152.5×5' },
      { id: 'pause-squat', name: 'Pauzový dřep (2 s) — variace (na díru (2 s pauza dole))', category: 'accessory', targetSets: '3', targetReps: '5', targetWeight: '132.5', note: 'Tvá 5.–7. „hlavní“ série na dřep. Sticking point.' },
      { id: 'bulgarian', name: 'Bulharský dřep (činky)', category: 'accessory', targetSets: '3', targetReps: '8–10/nohu', targetWeight: '2× činka střední', note: 'unilaterální quad + hýždě. Rotuje po blocích. Nízký–střední objem – nohy šetříme; když je readiness nízký, tenhle slot ubereš první.' },
      { id: 'ab-wheel', name: 'Ab wheel / hanging leg raise', category: 'core', targetSets: '3', targetReps: '10–12', note: 'Břicho.' },
      { id: 'pallof', name: 'Pallof press (anti-rotace)', category: 'core', targetSets: '2', targetReps: '10/str.', targetWeight: 'lehká', note: 'Core stabilita, nízká únava.' },
    ]),
    npStrength(NP_BENCH, [
      { id: 'bench', name: 'Bench Press (Comp.)', nameShort: 'Bench Press', category: 'main', setPlan: [{ label: 'Objemová', weight: '102.5', reps: '8', rpe: '8' }, { label: 'OVERLOAD', weight: '115', reps: '2', rpe: '8' }, { label: 'Back-off', weight: '107.5', reps: '6', rpe: '8' }, { label: 'Back-off', weight: '107.5', reps: '5', rpe: '8' }], targetSets: '4', targetReps: '8/2/6/5', targetWeight: '102.5/115/107.5/107.5 kg', rpe: '8', note: 'Vlna (zapiš top/overload sérii): Objemová 102.5×8 → OVERLOAD 115×2 → Back-off 107.5×6 → Back-off 107.5×5' },
      { id: 'spoto', name: 'Spoto press (2–3 cm nad hrudí) — variace na start z prsu', category: 'accessory', targetSets: '3', targetReps: '6', targetWeight: '100', note: 'Cílí slabinu (tlak z prsu). Bez odrazu. Rotuje po blocích.' },
      { id: 'triceps-pushdown', name: 'Triceps pushdown (kladka)', category: 'isolation', targetSets: '3', targetReps: '10–12', targetWeight: 'střední', note: 'Náhrada dipů – loketní izolace, šetří ramena. Rotuje po blocích.' },
      { id: 'pullup', name: 'Weighted pull-up (podhmat úzko – BICEPS)', category: 'accessory', targetSets: '3', targetReps: '8', note: 'Tvůj pull-up #1 – biceps varianta. Každý push den. Úchop rotuje.' },
      { id: 'bicep-curl', name: 'Bicepsový zdvih (jednoručky (supinace))', category: 'isolation', targetSets: '3', targetReps: '10–12', targetWeight: 'střední', note: 'Biceps. Varianta rotuje.' },
      { id: 'face-pulls', name: 'Face pull (jen objemový týden)', category: 'prevention', targetSets: '3', targetReps: '15–20', targetWeight: 'lehká', note: 'Zdraví ramen – nahrazuje objem, co dřív dělaly dipy.' },
      { id: 'ab-wheel', name: 'Ab wheel / hanging leg raise', category: 'core', targetSets: '3', targetReps: '10–12', note: 'Břicho.' },
    ]),
    npWedHiit(),
    npTueRest(),
    npStrength(NP_TAH, [
      { id: 'deadlift', name: 'Deadlift (Konvenční)', nameShort: 'Deadlift', category: 'main', setPlan: [{ label: 'Objemová', weight: '185', reps: '8', rpe: '8' }, { label: 'OVERLOAD', weight: '207.5', reps: '2', rpe: '8' }, { label: 'Back-off', weight: '195', reps: '6', rpe: '8' }], targetSets: '3', targetReps: '8/2/6', targetWeight: '185/207.5/195 kg', rpe: '8', note: 'Vlna (zapiš top/overload sérii): Objemová 185×8 → OVERLOAD 207.5×2 → Back-off 195×6' },
      { id: 'db-row', name: 'Bent-over dumbbell row (jednoručky v předklonu) — silná záda = silný tah', category: 'accessory', targetSets: '3', targetReps: '8–10', targetWeight: '40', note: 'Váha je NA JEDNU jednoručku, v každé ruce jedna. Půlka bývalé osy. Hlavní stavitel zad. Rotuje po blocích.' },
      { id: 'pullup-back', name: 'Weighted pull-up (nadhmat široko – ZÁDA)', category: 'accessory', targetSets: '3', targetReps: '8', note: 'Tvůj pull-up #2 – zádová varianta. Každý pull den. Úchop rotuje.' },
      { id: 'bicep-curl-2', name: 'Bicepsový zdvih (kladívkový (hammer)) — 2. expozice', category: 'isolation', targetSets: '3', targetReps: '8–10', targetWeight: 'střední', note: 'Biceps podruhé v týdnu. Varianta rotuje.' },
      { id: 'ab-wheel-dl', name: 'Ab wheel / hanging leg raise', category: 'core', targetSets: '3', targetReps: '10–12', note: 'Břicho.' },
    ]),
    npSatHiit(),
    npFriRest(),
  ],
};

const np3: Week = {
  number: 3, label: 'W3 – Akumulace', dateFrom: '2026-09-14', dateTo: '2026-09-20',
  phase: 'Blok A — Akumulace', phaseKey: 'phase1',
  description: 'Vrchol akumulace (tvůj oblíbený „týden 3“ styl). Nejvyšší objem bloku.',
  days: [
    npStrength(NP_DREP, [
      { id: 'squat', name: 'Back Squat (Low Bar)', nameShort: 'Back Squat', category: 'main', setPlan: [{ label: 'Objemová', weight: '152.5', reps: '6', rpe: '8' }, { label: 'OVERLOAD', weight: '170', reps: '2', rpe: '8-9' }, { label: 'Back-off', weight: '155', reps: '6', rpe: '8' }, { label: 'Back-off', weight: '155', reps: '5', rpe: '8' }], targetSets: '4', targetReps: '6/2/6/5', targetWeight: '152.5/170/155/155 kg', rpe: '8', note: 'Vlna (zapiš top/overload sérii): Objemová 152.5×6 → OVERLOAD 170×2 → Back-off 155×6 → Back-off 155×5' },
      { id: 'pause-squat', name: 'Pauzový dřep (2 s) — variace (na díru (2 s pauza dole))', category: 'accessory', targetSets: '3', targetReps: '3', targetWeight: '145', note: 'Tvá 5.–7. „hlavní“ série na dřep. Sticking point.' },
      { id: 'bulgarian', name: 'Bulharský dřep (činky)', category: 'accessory', targetSets: '3', targetReps: '6/nohu', targetWeight: '2× činka střední', note: 'unilaterální quad + hýždě. Rotuje po blocích. Nízký–střední objem – nohy šetříme; když je readiness nízký, tenhle slot ubereš první.' },
      { id: 'ab-wheel', name: 'Ab wheel / hanging leg raise', category: 'core', targetSets: '3', targetReps: '10–12', note: 'Břicho.' },
      { id: 'pallof', name: 'Pallof press (anti-rotace)', category: 'core', targetSets: '2', targetReps: '10/str.', targetWeight: 'lehká', note: 'Core stabilita, nízká únava.' },
    ]),
    npStrength(NP_BENCH, [
      { id: 'bench', name: 'Bench Press (Comp.)', nameShort: 'Bench Press', category: 'main', setPlan: [{ label: 'Objemová', weight: '105', reps: '6', rpe: '8' }, { label: 'OVERLOAD', weight: '117.5', reps: '2', rpe: '8-9' }, { label: 'Back-off', weight: '110', reps: '6', rpe: '8' }, { label: 'Back-off', weight: '110', reps: '5', rpe: '8' }], targetSets: '4', targetReps: '6/2/6/5', targetWeight: '105/117.5/110/110 kg', rpe: '8', note: 'Vlna (zapiš top/overload sérii): Objemová 105×6 → OVERLOAD 117.5×2 → Back-off 110×6 → Back-off 110×5' },
      { id: 'paused-bench', name: 'Pauzový bench (2 s) — variace na start z prsu', category: 'accessory', targetSets: '3', targetReps: '4', targetWeight: '105', note: 'Cílí slabinu (tlak z prsu). Bez odrazu. Rotuje po blocích.' },
      { id: 'triceps-pushdown', name: 'Triceps pushdown (kladka)', category: 'isolation', targetSets: '3', targetReps: '8–10', targetWeight: 'střední', note: 'Náhrada dipů – loketní izolace, šetří ramena. Rotuje po blocích.' },
      { id: 'pullup', name: 'Weighted pull-up (podhmat úzko – BICEPS)', category: 'accessory', targetSets: '3', targetReps: '5', targetWeight: '+5–10 kg', note: 'Tvůj pull-up #1 – biceps varianta. Každý push den. Úchop rotuje.' },
      { id: 'bicep-curl', name: 'Bicepsový zdvih (jednoručky (supinace))', category: 'isolation', targetSets: '3', targetReps: '6–8', targetWeight: 'střední', note: 'Biceps. Varianta rotuje.' },
      { id: 'ab-wheel', name: 'Ab wheel / hanging leg raise', category: 'core', targetSets: '3', targetReps: '10–12', note: 'Břicho.' },
    ]),
    npWedHiit(),
    npTueRest(),
    npStrength(NP_TAH, [
      { id: 'deadlift', name: 'Deadlift (Konvenční)', nameShort: 'Deadlift', category: 'main', setPlan: [{ label: 'Objemová', weight: '187.5', reps: '6', rpe: '8' }, { label: 'OVERLOAD', weight: '212.5', reps: '2', rpe: '8-9' }, { label: 'Back-off', weight: '197.5', reps: '6', rpe: '8' }], targetSets: '3', targetReps: '6/2/6', targetWeight: '187.5/212.5/197.5 kg', rpe: '8', note: 'Vlna (zapiš top/overload sérii): Objemová 187.5×6 → OVERLOAD 212.5×2 → Back-off 197.5×6' },
      { id: 'db-row', name: 'Bent-over dumbbell row (jednoručky v předklonu) — silná záda = silný tah', category: 'accessory', targetSets: '4', targetReps: '5', targetWeight: '47.5', note: 'Váha je NA JEDNU jednoručku, v každé ruce jedna. Půlka bývalé osy. Hlavní stavitel zad. Rotuje po blocích.' },
      { id: 'pullup-back', name: 'Weighted pull-up (nadhmat široko – ZÁDA)', category: 'accessory', targetSets: '3', targetReps: '5', targetWeight: '+5–10 kg', note: 'Tvůj pull-up #2 – zádová varianta. Každý pull den. Úchop rotuje.' },
      { id: 'bicep-curl-2', name: 'Bicepsový zdvih (kladívkový (hammer)) — 2. expozice', category: 'isolation', targetSets: '3', targetReps: '8–10', targetWeight: 'střední', note: 'Biceps podruhé v týdnu. Varianta rotuje.' },
      { id: 'nordic-curls', name: 'Nordic curl (jen silový týden)', category: 'prevention', targetSets: '3', targetReps: '4–6', note: 'Prevence hamstringů, rotuje. V objemovém týdnu vynech – nohy fried před sobotním HIIT.' },
      { id: 'ab-wheel-dl', name: 'Ab wheel / hanging leg raise', category: 'core', targetSets: '3', targetReps: '10–12', note: 'Břicho.' },
    ]),
    npSatHiit(),
    npFriRest(),
  ],
};

const np4: Week = {
  number: 4, label: 'W4 – Deload', dateFrom: '2026-09-21', dateTo: '2026-09-27',
  phase: 'Deload', phaseKey: 'deload', isDeload: true,
  description: 'Deload −40 % objemu. Aktivní regenerace, technika. HRV/readiness zpět nahoru.',
  days: [
    npStrength(NP_DREP, [
      { id: 'squat', name: 'Back Squat (Low Bar)', nameShort: 'Back Squat', category: 'main', setPlan: [{ label: 'Deload', weight: '130', reps: '5', rpe: '6' }, { label: 'Deload', weight: '130', reps: '5', rpe: '6' }, { label: 'Deload', weight: '132.5', reps: '5', rpe: '6-7' }], targetSets: '3', targetReps: '5/5/5', targetWeight: '130/130/132.5 kg', rpe: '6', note: 'Vlna (zapiš top/overload sérii): Deload 130×5 → Deload 130×5 → Deload 132.5×5' },
      { id: 'pause-squat', name: 'Pauzový dřep (2 s)', category: 'accessory', targetSets: '2', targetReps: '5', targetWeight: '115', note: 'Lehce, technika v díře.' },
      { id: 'ab-wheel', name: 'Ab wheel / hanging leg raise', category: 'core', targetSets: '2', targetReps: '10', note: 'Břicho – každý trénink.' },
    ]),
    npStrength(NP_BENCH, [
      { id: 'bench', name: 'Bench Press (Comp.)', nameShort: 'Bench Press', category: 'main', setPlan: [{ label: 'Deload', weight: '90', reps: '5', rpe: '6' }, { label: 'Deload', weight: '90', reps: '5', rpe: '6' }, { label: 'Deload', weight: '92.5', reps: '5', rpe: '6-7' }], targetSets: '3', targetReps: '5/5/5', targetWeight: '90/90/92.5 kg', rpe: '6', note: 'Vlna (zapiš top/overload sérii): Deload 90×5 → Deload 90×5 → Deload 92.5×5' },
      { id: 'pullup', name: 'Weighted pull-up (podhmat úzko – biceps)', category: 'accessory', targetSets: '2', targetReps: '6', note: 'Lehce.' },
      { id: 'face-pulls', name: 'Face pulls', category: 'prevention', targetSets: '3', targetReps: '15', targetWeight: 'lehká', note: 'Prehab ramen.' },
      { id: 'ab-wheel', name: 'Ab wheel', category: 'core', targetSets: '2', targetReps: '10', note: 'Břicho.' },
    ]),
    npWedHiit(),
    npTueRest(),
    npStrength(NP_TAH, [
      { id: 'deadlift', name: 'Deadlift (Konvenční)', nameShort: 'Deadlift', category: 'main', setPlan: [{ label: 'Deload', weight: '160', reps: '5', rpe: '6' }, { label: 'Deload', weight: '160', reps: '5', rpe: '6' }, { label: 'Deload', weight: '165', reps: '5', rpe: '6-7' }], targetSets: '3', targetReps: '5/5/5', targetWeight: '160/160/165 kg', rpe: '6', note: 'Vlna (zapiš top/overload sérii): Deload 160×5 → Deload 160×5 → Deload 165×5' },
      { id: 'db-row', name: 'Bent-over dumbbell row (jednoručky v předklonu) — silná záda = silný tah', category: 'accessory', targetSets: '2', targetReps: '8', targetWeight: '35', note: 'DELOAD. Váha je NA JEDNU jednoručku, v každé ruce jedna. Půlka bývalé osy. Hlavní stavitel zad.' },
      { id: 'pullup-back', name: 'Weighted pull-up (nadhmat široko – záda)', category: 'accessory', targetSets: '2', targetReps: '6', note: 'Lehce.' },
      { id: 'ab-wheel-dl', name: 'Ab wheel', category: 'core', targetSets: '2', targetReps: '10', note: 'Břicho.' },
    ]),
    npSatHiit(),
    npFriRest(),
  ],
};

const np5: Week = {
  number: 5, label: 'W5 – Síla', dateFrom: '2026-09-28', dateTo: '2026-10-04',
  phase: 'Blok B — Síla', phaseKey: 'phase2',
  description: 'Vstup do síly. Zavádíme pětky/trojky. Ramp → top → overload → back-off.',
  days: [
    npStrength(NP_DREP, [
      { id: 'squat', name: 'Back Squat (Low Bar)', nameShort: 'Back Squat', category: 'main', setPlan: [{ label: 'TOP', weight: '157.5', reps: '5', rpe: '8' }, { label: 'OVERLOAD', weight: '165', reps: '3', rpe: '8-9' }, { label: 'Back-off', weight: '152.5', reps: '5', rpe: '8' }, { label: 'Back-off', weight: '152.5', reps: '5', rpe: '8' }], targetSets: '4', targetReps: '5/3/5/5', targetWeight: '157.5/165/152.5/152.5 kg', rpe: '8', note: 'Vlna (zapiš top/overload sérii): TOP 157.5×5 → OVERLOAD 165×3 → Back-off 152.5×5 → Back-off 152.5×5' },
      { id: 'pin-squat', name: 'Pin dřep (z kolíků) — variace (z mrtvého bodu)', category: 'accessory', targetSets: '3', targetReps: '3', targetWeight: '145', note: 'Tvá 5.–7. „hlavní“ série na dřep. Sticking point.' },
      { id: 'walking-lunges', name: 'Chodící výpady (činky)', category: 'accessory', targetSets: '3', targetReps: '8/nohu', targetWeight: '2× činka lehká–stř.', note: 'unilaterální, quad + hýždě, mobilita kyčle. Rotuje po blocích. Nízký–střední objem – nohy šetříme; když je readiness nízký, tenhle slot ubereš první.' },
      { id: 'ab-wheel', name: 'Ab wheel / hanging leg raise', category: 'core', targetSets: '3', targetReps: '10–12', note: 'Břicho.' },
      { id: 'pallof', name: 'Pallof press (anti-rotace)', category: 'core', targetSets: '2', targetReps: '10/str.', targetWeight: 'lehká', note: 'Core stabilita, nízká únava.' },
    ]),
    npStrength(NP_BENCH, [
      { id: 'bench', name: 'Bench Press (Comp.)', nameShort: 'Bench Press', category: 'main', setPlan: [{ label: 'TOP', weight: '107.5', reps: '5', rpe: '8' }, { label: 'OVERLOAD', weight: '112.5', reps: '3', rpe: '8-9' }, { label: 'Back-off', weight: '105', reps: '5', rpe: '8' }, { label: 'Back-off', weight: '105', reps: '5', rpe: '8' }], targetSets: '4', targetReps: '5/3/5/5', targetWeight: '107.5/112.5/105/105 kg', rpe: '8', note: 'Vlna (zapiš top/overload sérii): TOP 107.5×5 → OVERLOAD 112.5×3 → Back-off 105×5 → Back-off 105×5' },
      { id: 'long-pause-bench', name: 'Dlouhý pauzový bench (3 s) — variace na start z prsu', category: 'accessory', targetSets: '3', targetReps: '4', targetWeight: '102.5', note: 'Cílí slabinu (tlak z prsu). Bez odrazu. Rotuje po blocích.' },
      { id: 'triceps-overhead', name: 'Overhead extension s lanem', category: 'isolation', targetSets: '3', targetReps: '8–10', targetWeight: 'střední', note: 'Náhrada dipů – protažený triceps, šetří ramena. Rotuje po blocích.' },
      { id: 'pullup', name: 'Weighted pull-up (neutrální úchop – BICEPS)', category: 'accessory', targetSets: '3', targetReps: '5', targetWeight: '+5–10 kg', note: 'Tvůj pull-up #1 – biceps varianta. Každý push den. Úchop rotuje.' },
      { id: 'bicep-curl', name: 'Bicepsový zdvih (na šikmé lavici)', category: 'isolation', targetSets: '3', targetReps: '6–8', targetWeight: 'střední', note: 'Biceps. Varianta rotuje.' },
      { id: 'ab-wheel', name: 'Ab wheel / hanging leg raise', category: 'core', targetSets: '3', targetReps: '10–12', note: 'Břicho.' },
    ]),
    npWedHiit(),
    npTueRest(),
    npStrength(NP_TAH, [
      { id: 'deadlift', name: 'Deadlift (Konvenční)', nameShort: 'Deadlift', category: 'main', setPlan: [{ label: 'TOP', weight: '195', reps: '5', rpe: '8' }, { label: 'OVERLOAD', weight: '205', reps: '3', rpe: '8-9' }, { label: 'Back-off', weight: '187.5', reps: '5', rpe: '8' }], targetSets: '3', targetReps: '5/3/5', targetWeight: '195/205/187.5 kg', rpe: '8', note: 'Vlna (zapiš top/overload sérii): TOP 195×5 → OVERLOAD 205×3 → Back-off 187.5×5' },
      { id: 'chest-supported-row', name: 'Chest-supported row (na lavici/stroji) — silná záda = silný tah', category: 'accessory', targetSets: '4', targetReps: '5', targetWeight: 'stroj těžká', note: 'Hlavní stavitel zad. Rotuje po blocích, střídá síla/objem.' },
      { id: 'pullup-back', name: 'Weighted pull-up (nadhmat střední – ZÁDA)', category: 'accessory', targetSets: '3', targetReps: '5', targetWeight: '+5–10 kg', note: 'Tvůj pull-up #2 – zádová varianta. Každý pull den. Úchop rotuje.' },
      { id: 'bicep-curl-2', name: 'Bicepsový zdvih (jednoručky) — 2. expozice', category: 'isolation', targetSets: '3', targetReps: '8–10', targetWeight: 'střední', note: 'Biceps podruhé v týdnu. Varianta rotuje.' },
      { id: 'ghd', name: 'GHD raise (jen silový týden)', category: 'prevention', targetSets: '3', targetReps: '4–6', note: 'Prevence hamstringů, rotuje. V objemovém týdnu vynech – nohy fried před sobotním HIIT.' },
      { id: 'ab-wheel-dl', name: 'Ab wheel / hanging leg raise', category: 'core', targetSets: '3', targetReps: '10–12', note: 'Břicho.' },
    ]),
    npSatHiit(),
    npFriRest(),
  ],
};

const np6: Week = {
  number: 6, label: 'W6 – Síla', dateFrom: '2026-10-05', dateTo: '2026-10-11',
  phase: 'Blok B — Síla', phaseKey: 'phase2',
  description: 'Progrese, čtyřky na top setu. Objem doplňků nahoru (objemový týden).',
  days: [
    npStrength(NP_DREP, [
      { id: 'squat', name: 'Back Squat (Low Bar)', nameShort: 'Back Squat', category: 'main', setPlan: [{ label: 'TOP', weight: '160', reps: '4', rpe: '8' }, { label: 'OVERLOAD', weight: '167.5', reps: '2', rpe: '9' }, { label: 'Back-off', weight: '155', reps: '5', rpe: '8' }, { label: 'Back-off', weight: '155', reps: '4', rpe: '8' }], targetSets: '4', targetReps: '4/2/5/4', targetWeight: '160/167.5/155/155 kg', rpe: '8', note: 'Vlna (zapiš top/overload sérii): TOP 160×4 → OVERLOAD 167.5×2 → Back-off 155×5 → Back-off 155×4' },
      { id: 'pin-squat', name: 'Pin dřep (z kolíků) — variace (z mrtvého bodu)', category: 'accessory', targetSets: '3', targetReps: '5', targetWeight: '132.5', note: 'Tvá 5.–7. „hlavní“ série na dřep. Sticking point.' },
      { id: 'walking-lunges', name: 'Chodící výpady (činky)', category: 'accessory', targetSets: '3', targetReps: '10/nohu', targetWeight: '2× činka lehká–stř.', note: 'unilaterální, quad + hýždě, mobilita kyčle. Rotuje po blocích. Nízký–střední objem – nohy šetříme; když je readiness nízký, tenhle slot ubereš první.' },
      { id: 'ab-wheel', name: 'Ab wheel / hanging leg raise', category: 'core', targetSets: '3', targetReps: '10–12', note: 'Břicho.' },
      { id: 'pallof', name: 'Pallof press (anti-rotace)', category: 'core', targetSets: '2', targetReps: '10/str.', targetWeight: 'lehká', note: 'Core stabilita, nízká únava.' },
    ]),
    npStrength(NP_BENCH, [
      { id: 'bench', name: 'Bench Press (Comp.)', nameShort: 'Bench Press', category: 'main', setPlan: [{ label: 'TOP', weight: '110', reps: '4', rpe: '8' }, { label: 'OVERLOAD', weight: '115', reps: '2', rpe: '9' }, { label: 'Back-off', weight: '107.5', reps: '5', rpe: '8' }, { label: 'Back-off', weight: '107.5', reps: '4', rpe: '8' }], targetSets: '4', targetReps: '4/2/5/4', targetWeight: '110/115/107.5/107.5 kg', rpe: '8', note: 'Vlna (zapiš top/overload sérii): TOP 110×4 → OVERLOAD 115×2 → Back-off 107.5×5 → Back-off 107.5×4' },
      { id: 'spoto', name: 'Spoto press (2–3 cm nad hrudí) — variace na start z prsu', category: 'accessory', targetSets: '3', targetReps: '6', targetWeight: '100', note: 'Cílí slabinu (tlak z prsu). Bez odrazu. Rotuje po blocích.' },
      { id: 'triceps-overhead', name: 'Overhead extension s lanem', category: 'isolation', targetSets: '3', targetReps: '10–12', targetWeight: 'střední', note: 'Náhrada dipů – protažený triceps, šetří ramena. Rotuje po blocích.' },
      { id: 'pullup', name: 'Weighted pull-up (neutrální úchop – BICEPS)', category: 'accessory', targetSets: '3', targetReps: '8', note: 'Tvůj pull-up #1 – biceps varianta. Každý push den. Úchop rotuje.' },
      { id: 'bicep-curl', name: 'Bicepsový zdvih (na šikmé lavici)', category: 'isolation', targetSets: '3', targetReps: '10–12', targetWeight: 'střední', note: 'Biceps. Varianta rotuje.' },
      { id: 'face-pulls', name: 'Face pull (jen objemový týden)', category: 'prevention', targetSets: '3', targetReps: '15–20', targetWeight: 'lehká', note: 'Zdraví ramen – nahrazuje objem, co dřív dělaly dipy.' },
      { id: 'ab-wheel', name: 'Ab wheel / hanging leg raise', category: 'core', targetSets: '3', targetReps: '10–12', note: 'Břicho.' },
    ]),
    npWedHiit(),
    npTueRest(),
    npStrength(NP_TAH, [
      { id: 'deadlift', name: 'Deadlift (Konvenční)', nameShort: 'Deadlift', category: 'main', setPlan: [{ label: 'TOP', weight: '200', reps: '4', rpe: '8' }, { label: 'OVERLOAD', weight: '210', reps: '2', rpe: '9' }, { label: 'Back-off', weight: '192.5', reps: '5', rpe: '8' }], targetSets: '3', targetReps: '4/2/5', targetWeight: '200/210/192.5 kg', rpe: '8', note: 'Vlna (zapiš top/overload sérii): TOP 200×4 → OVERLOAD 210×2 → Back-off 192.5×5' },
      { id: 'chest-supported-row', name: 'Chest-supported row (na lavici/stroji) — silná záda = silný tah', category: 'accessory', targetSets: '3', targetReps: '8–10', targetWeight: 'stroj střední', note: 'Hlavní stavitel zad. Rotuje po blocích, střídá síla/objem.' },
      { id: 'pullup-back', name: 'Weighted pull-up (nadhmat střední – ZÁDA)', category: 'accessory', targetSets: '3', targetReps: '8', note: 'Tvůj pull-up #2 – zádová varianta. Každý pull den. Úchop rotuje.' },
      { id: 'bicep-curl-2', name: 'Bicepsový zdvih (jednoručky) — 2. expozice', category: 'isolation', targetSets: '3', targetReps: '8–10', targetWeight: 'střední', note: 'Biceps podruhé v týdnu. Varianta rotuje.' },
      { id: 'ab-wheel-dl', name: 'Ab wheel / hanging leg raise', category: 'core', targetSets: '3', targetReps: '10–12', note: 'Břicho.' },
    ]),
    npSatHiit(),
    npFriRest(),
  ],
};

const np7: Week = {
  number: 7, label: 'W7 – Síla', dateFrom: '2026-10-12', dateTo: '2026-10-18',
  phase: 'Blok B — Síla', phaseKey: 'phase2',
  description: 'Nejvyšší intenzita bloku B – trojky/dvojky. Silové doplňky.',
  days: [
    npStrength(NP_DREP, [
      { id: 'squat', name: 'Back Squat (Low Bar)', nameShort: 'Back Squat', category: 'main', setPlan: [{ label: 'TOP', weight: '167.5', reps: '3', rpe: '8-9' }, { label: 'OVERLOAD', weight: '172.5', reps: '2', rpe: '9' }, { label: 'Back-off', weight: '157.5', reps: '4', rpe: '8' }, { label: 'Back-off', weight: '157.5', reps: '4', rpe: '8' }], targetSets: '4', targetReps: '3/2/4/4', targetWeight: '167.5/172.5/157.5/157.5 kg', rpe: '8-9', note: 'Vlna (zapiš top/overload sérii): TOP 167.5×3 → OVERLOAD 172.5×2 → Back-off 157.5×4 → Back-off 157.5×4' },
      { id: 'pin-squat', name: 'Pin dřep (z kolíků) — variace (z mrtvého bodu)', category: 'accessory', targetSets: '3', targetReps: '3', targetWeight: '145', note: 'Tvá 5.–7. „hlavní“ série na dřep. Sticking point.' },
      { id: 'walking-lunges', name: 'Chodící výpady (činky)', category: 'accessory', targetSets: '3', targetReps: '8/nohu', targetWeight: '2× činka lehká–stř.', note: 'unilaterální, quad + hýždě, mobilita kyčle. Rotuje po blocích. Nízký–střední objem – nohy šetříme; když je readiness nízký, tenhle slot ubereš první.' },
      { id: 'ab-wheel', name: 'Ab wheel / hanging leg raise', category: 'core', targetSets: '3', targetReps: '10–12', note: 'Břicho.' },
      { id: 'pallof', name: 'Pallof press (anti-rotace)', category: 'core', targetSets: '2', targetReps: '10/str.', targetWeight: 'lehká', note: 'Core stabilita, nízká únava.' },
    ]),
    npStrength(NP_BENCH, [
      { id: 'bench', name: 'Bench Press (Comp.)', nameShort: 'Bench Press', category: 'main', setPlan: [{ label: 'TOP', weight: '115', reps: '3', rpe: '8-9' }, { label: 'OVERLOAD', weight: '117.5', reps: '2', rpe: '9' }, { label: 'Back-off', weight: '107.5', reps: '4', rpe: '8' }, { label: 'Back-off', weight: '107.5', reps: '4', rpe: '8' }], targetSets: '4', targetReps: '3/2/4/4', targetWeight: '115/117.5/107.5/107.5 kg', rpe: '8-9', note: 'Vlna (zapiš top/overload sérii): TOP 115×3 → OVERLOAD 117.5×2 → Back-off 107.5×4 → Back-off 107.5×4' },
      { id: 'long-pause-bench', name: 'Dlouhý pauzový bench (3 s) — variace na start z prsu', category: 'accessory', targetSets: '3', targetReps: '4', targetWeight: '102.5', note: 'Cílí slabinu (tlak z prsu). Bez odrazu. Rotuje po blocích.' },
      { id: 'triceps-overhead', name: 'Overhead extension s lanem', category: 'isolation', targetSets: '3', targetReps: '8–10', targetWeight: 'střední', note: 'Náhrada dipů – protažený triceps, šetří ramena. Rotuje po blocích.' },
      { id: 'pullup', name: 'Weighted pull-up (neutrální úchop – BICEPS)', category: 'accessory', targetSets: '3', targetReps: '5', targetWeight: '+5–10 kg', note: 'Tvůj pull-up #1 – biceps varianta. Každý push den. Úchop rotuje.' },
      { id: 'bicep-curl', name: 'Bicepsový zdvih (na šikmé lavici)', category: 'isolation', targetSets: '3', targetReps: '6–8', targetWeight: 'střední', note: 'Biceps. Varianta rotuje.' },
      { id: 'ab-wheel', name: 'Ab wheel / hanging leg raise', category: 'core', targetSets: '3', targetReps: '10–12', note: 'Břicho.' },
    ]),
    npWedHiit(),
    npTueRest(),
    npStrength(NP_TAH, [
      { id: 'deadlift', name: 'Deadlift (Konvenční)', nameShort: 'Deadlift', category: 'main', setPlan: [{ label: 'TOP', weight: '207.5', reps: '3', rpe: '8-9' }, { label: 'OVERLOAD', weight: '215', reps: '2', rpe: '9' }, { label: 'Back-off', weight: '195', reps: '4', rpe: '8' }], targetSets: '3', targetReps: '3/2/4', targetWeight: '207.5/215/195 kg', rpe: '8-9', note: 'Vlna (zapiš top/overload sérii): TOP 207.5×3 → OVERLOAD 215×2 → Back-off 195×4' },
      { id: 'chest-supported-row', name: 'Chest-supported row (na lavici/stroji) — silná záda = silný tah', category: 'accessory', targetSets: '4', targetReps: '5', targetWeight: 'stroj těžká', note: 'Hlavní stavitel zad. Rotuje po blocích, střídá síla/objem.' },
      { id: 'pullup-back', name: 'Weighted pull-up (nadhmat střední – ZÁDA)', category: 'accessory', targetSets: '3', targetReps: '5', targetWeight: '+5–10 kg', note: 'Tvůj pull-up #2 – zádová varianta. Každý pull den. Úchop rotuje.' },
      { id: 'bicep-curl-2', name: 'Bicepsový zdvih (jednoručky) — 2. expozice', category: 'isolation', targetSets: '3', targetReps: '8–10', targetWeight: 'střední', note: 'Biceps podruhé v týdnu. Varianta rotuje.' },
      { id: 'ghd', name: 'GHD raise (jen silový týden)', category: 'prevention', targetSets: '3', targetReps: '4–6', note: 'Prevence hamstringů, rotuje. V objemovém týdnu vynech – nohy fried před sobotním HIIT.' },
      { id: 'ab-wheel-dl', name: 'Ab wheel / hanging leg raise', category: 'core', targetSets: '3', targetReps: '10–12', note: 'Břicho.' },
    ]),
    npSatHiit(),
    npFriRest(),
  ],
};

const np8: Week = {
  number: 8, label: 'W8 – Deload', dateFrom: '2026-10-19', dateTo: '2026-10-25',
  phase: 'Deload', phaseKey: 'deload', isDeload: true,
  description: 'Deload −50 %. Před intenzifikací plně zregenerovat.',
  days: [
    npStrength(NP_DREP, [
      { id: 'squat', name: 'Back Squat (Low Bar)', nameShort: 'Back Squat', category: 'main', setPlan: [{ label: 'Deload', weight: '140', reps: '3', rpe: '6-7' }, { label: 'Deload', weight: '140', reps: '3', rpe: '6-7' }, { label: 'Deload', weight: '142.5', reps: '3', rpe: '7' }], targetSets: '3', targetReps: '3/3/3', targetWeight: '140/140/142.5 kg', rpe: '6-7', note: 'Vlna (zapiš top/overload sérii): Deload 140×3 → Deload 140×3 → Deload 142.5×3' },
      { id: 'pause-squat', name: 'Pauzový dřep (2 s)', category: 'accessory', targetSets: '2', targetReps: '3', targetWeight: '125', note: 'Lehce, technika v díře.' },
      { id: 'ab-wheel', name: 'Ab wheel / hanging leg raise', category: 'core', targetSets: '2', targetReps: '10', note: 'Břicho – každý trénink.' },
    ]),
    npStrength(NP_BENCH, [
      { id: 'bench', name: 'Bench Press (Comp.)', nameShort: 'Bench Press', category: 'main', setPlan: [{ label: 'Deload', weight: '95', reps: '3', rpe: '6-7' }, { label: 'Deload', weight: '95', reps: '3', rpe: '6-7' }, { label: 'Deload', weight: '97.5', reps: '3', rpe: '7' }], targetSets: '3', targetReps: '3/3/3', targetWeight: '95/95/97.5 kg', rpe: '6-7', note: 'Vlna (zapiš top/overload sérii): Deload 95×3 → Deload 95×3 → Deload 97.5×3' },
      { id: 'pullup', name: 'Weighted pull-up (neutrální úchop – biceps)', category: 'accessory', targetSets: '2', targetReps: '6', note: 'Lehce.' },
      { id: 'face-pulls', name: 'Face pulls', category: 'prevention', targetSets: '3', targetReps: '15', targetWeight: 'lehká', note: 'Prehab ramen.' },
      { id: 'ab-wheel', name: 'Ab wheel', category: 'core', targetSets: '2', targetReps: '10', note: 'Břicho.' },
    ]),
    npWedHiit(),
    npTueRest(),
    npStrength(NP_TAH, [
      { id: 'deadlift', name: 'Deadlift (Konvenční)', nameShort: 'Deadlift', category: 'main', setPlan: [{ label: 'Deload', weight: '172.5', reps: '3', rpe: '6-7' }, { label: 'Deload', weight: '172.5', reps: '3', rpe: '6-7' }, { label: 'Deload', weight: '177.5', reps: '3', rpe: '7' }], targetSets: '3', targetReps: '3/3/3', targetWeight: '172.5/172.5/177.5 kg', rpe: '6-7', note: 'Vlna (zapiš top/overload sérii): Deload 172.5×3 → Deload 172.5×3 → Deload 177.5×3' },
      { id: 'chest-supported-row', name: 'Chest-supported row (na lavici/stroji)', category: 'accessory', targetSets: '2', targetReps: '8', targetWeight: 'stroj lehká', note: 'Lehce, záda.' },
      { id: 'pullup-back', name: 'Weighted pull-up (nadhmat střední – záda)', category: 'accessory', targetSets: '2', targetReps: '6', note: 'Lehce.' },
      { id: 'ab-wheel-dl', name: 'Ab wheel', category: 'core', targetSets: '2', targetReps: '10', note: 'Břicho.' },
    ]),
    npSatHiit(),
    npFriRest(),
  ],
};

const np9: Week = {
  number: 9, label: 'W9 – Intenzifikace', dateFrom: '2026-10-26', dateTo: '2026-11-01',
  phase: 'Blok C — Intenzifikace', phaseKey: 'phase3',
  description: 'Vstup do intenzifikace – tvůj „pozdní“ vlnový systém: dvojka na top, pak objemové back-offy. 120 na benchi má být LEHKÝCH.',
  days: [
    npStrength(NP_DREP, [
      { id: 'squat', name: 'Back Squat (Low Bar)', nameShort: 'Back Squat', category: 'main', setPlan: [{ label: 'Nájezd', weight: '162.5', reps: '3', rpe: '8' }, { label: 'TOP', weight: '172.5', reps: '2', rpe: '9' }, { label: 'Back-off', weight: '157.5', reps: '5', rpe: '8' }, { label: 'Back-off', weight: '157.5', reps: '5', rpe: '8' }], targetSets: '4', targetReps: '3/2/5/5', targetWeight: '162.5/172.5/157.5/157.5 kg', rpe: '8', note: 'Vlna (zapiš top/overload sérii): Nájezd 162.5×3 → TOP 172.5×2 → Back-off 157.5×5 → Back-off 157.5×5' },
      { id: 'pause-squat', name: 'Pauzový dřep (2 s) — variace (na díru — ostří techniku k testu)', category: 'accessory', targetSets: '3', targetReps: '3', targetWeight: '147.5', note: 'Tvá 5.–7. „hlavní“ série na dřep. Sticking point.' },
      { id: 'leg-press', name: 'Leg press (stroj)', category: 'accessory', targetSets: '4', targetReps: '6–8', targetWeight: 'stroj střední–těžká, RPE 8', note: 'quad bez axiálního zatížení — fatigue mgmt (Israetel s. 93). Rotuje po blocích. Nízký–střední objem – nohy šetříme; když je readiness nízký, tenhle slot ubereš první.' },
      { id: 'ab-wheel', name: 'Ab wheel / hanging leg raise', category: 'core', targetSets: '3', targetReps: '10–12', note: 'Břicho.' },
      { id: 'pallof', name: 'Pallof press (anti-rotace)', category: 'core', targetSets: '2', targetReps: '10/str.', targetWeight: 'lehká', note: 'Core stabilita, nízká únava.' },
    ]),
    npStrength(NP_BENCH, [
      { id: 'bench', name: 'Bench Press (Comp.)', nameShort: 'Bench Press', category: 'main', setPlan: [{ label: 'Nájezd', weight: '112.5', reps: '3', rpe: '8' }, { label: 'TOP', weight: '117.5', reps: '2', rpe: '9' }, { label: 'Back-off', weight: '107.5', reps: '5', rpe: '8' }, { label: 'Back-off', weight: '107.5', reps: '5', rpe: '8' }], targetSets: '4', targetReps: '3/2/5/5', targetWeight: '112.5/117.5/107.5/107.5 kg', rpe: '8', note: 'Vlna (zapiš top/overload sérii): Nájezd 112.5×3 → TOP 117.5×2 → Back-off 107.5×5 → Back-off 107.5×5' },
      { id: 'pin-press', name: 'Pin press (z kolíků z prsu) — variace na start z prsu', category: 'accessory', targetSets: '3', targetReps: '4', targetWeight: '107.5', note: 'Cílí slabinu (tlak z prsu). Bez odrazu. Rotuje po blocích.' },
      { id: 'triceps-skull', name: 'Skull crusher / JM press', category: 'isolation', targetSets: '3', targetReps: '8–10', targetWeight: 'střední', note: 'Náhrada dipů – triceps na lockout, šetří ramena. Rotuje po blocích.' },
      { id: 'pullup', name: 'Weighted pull-up (podhmat úzko – BICEPS)', category: 'accessory', targetSets: '3', targetReps: '5', targetWeight: '+5–10 kg', note: 'Tvůj pull-up #1 – biceps varianta. Každý push den. Úchop rotuje.' },
      { id: 'bicep-curl', name: 'Bicepsový zdvih (EZ osa)', category: 'isolation', targetSets: '3', targetReps: '6–8', targetWeight: 'střední', note: 'Biceps. Varianta rotuje.' },
      { id: 'ab-wheel', name: 'Ab wheel / hanging leg raise', category: 'core', targetSets: '3', targetReps: '10–12', note: 'Břicho.' },
    ]),
    npWedHiit(),
    npTueRest(),
    npStrength(NP_TAH, [
      { id: 'deadlift', name: 'Deadlift (Konvenční)', nameShort: 'Deadlift', category: 'main', setPlan: [{ label: 'Nájezd', weight: '202.5', reps: '3', rpe: '8' }, { label: 'TOP', weight: '215', reps: '2', rpe: '9' }, { label: 'Back-off', weight: '195', reps: '5', rpe: '8' }], targetSets: '3', targetReps: '3/2/5', targetWeight: '202.5/215/195 kg', rpe: '8', note: 'Vlna (zapiš top/overload sérii): Nájezd 202.5×3 → TOP 215×2 → Back-off 195×5' },
      { id: 'pendlay-row', name: 'Pendlay row (z podlahy) — silná záda = silný tah', category: 'accessory', targetSets: '4', targetReps: '5', targetWeight: '97.5', note: 'Hlavní stavitel zad. Rotuje po blocích, střídá síla/objem.' },
      { id: 'pullup-back', name: 'Weighted pull-up (nadhmat široko – ZÁDA)', category: 'accessory', targetSets: '3', targetReps: '5', targetWeight: '+5–10 kg', note: 'Tvůj pull-up #2 – zádová varianta. Každý pull den. Úchop rotuje.' },
      { id: 'bicep-curl-2', name: 'Bicepsový zdvih (kladívkový (hammer)) — 2. expozice', category: 'isolation', targetSets: '3', targetReps: '8–10', targetWeight: 'střední', note: 'Biceps podruhé v týdnu. Varianta rotuje.' },
      { id: 'nordic-curls', name: 'Nordic curl (jen silový týden)', category: 'prevention', targetSets: '3', targetReps: '4–6', note: 'Prevence hamstringů, rotuje. V objemovém týdnu vynech – nohy fried před sobotním HIIT.' },
      { id: 'ab-wheel-dl', name: 'Ab wheel / hanging leg raise', category: 'core', targetSets: '3', targetReps: '10–12', note: 'Břicho.' },
    ]),
    npSatHiit(),
    npFriRest(),
  ],
};

const np10: Week = {
  number: 10, label: 'W10 – Intenzifikace', dateFrom: '2026-11-02', dateTo: '2026-11-08',
  phase: 'Blok C — Intenzifikace', phaseKey: 'phase3',
  description: 'První top singly (95 %). 120 kg bench lehce, 125 se objevuje.',
  days: [
    npStrength(NP_DREP, [
      { id: 'squat', name: 'Back Squat (Low Bar)', nameShort: 'Back Squat', category: 'main', setPlan: [{ label: 'Nájezd', weight: '167.5', reps: '2', rpe: '8' }, { label: 'TOP single', weight: '175', reps: '1', rpe: '9' }, { label: 'Back-off', weight: '160', reps: '4', rpe: '8' }, { label: 'Back-off', weight: '160', reps: '3', rpe: '8' }], targetSets: '4', targetReps: '2/1/4/3', targetWeight: '167.5/175/160/160 kg', rpe: '8', note: 'Vlna (zapiš top/overload sérii): Nájezd 167.5×2 → TOP single 175×1 → Back-off 160×4 → Back-off 160×3' },
      { id: 'pause-squat', name: 'Pauzový dřep (2 s) — variace (na díru — ostří techniku k testu)', category: 'accessory', targetSets: '3', targetReps: '5', targetWeight: '137.5', note: 'Tvá 5.–7. „hlavní“ série na dřep. Sticking point.' },
      { id: 'leg-press', name: 'Leg press (stroj)', category: 'accessory', targetSets: '3', targetReps: '10–12', targetWeight: 'stroj střední–těžká, RPE 8', note: 'quad bez axiálního zatížení — fatigue mgmt (Israetel s. 93). Rotuje po blocích. Nízký–střední objem – nohy šetříme; když je readiness nízký, tenhle slot ubereš první.' },
      { id: 'ab-wheel', name: 'Ab wheel / hanging leg raise', category: 'core', targetSets: '3', targetReps: '10–12', note: 'Břicho.' },
      { id: 'pallof', name: 'Pallof press (anti-rotace)', category: 'core', targetSets: '2', targetReps: '10/str.', targetWeight: 'lehká', note: 'Core stabilita, nízká únava.' },
    ]),
    npStrength(NP_BENCH, [
      { id: 'bench', name: 'Bench Press (Comp.)', nameShort: 'Bench Press', category: 'main', setPlan: [{ label: 'Nájezd', weight: '115', reps: '2', rpe: '8' }, { label: 'TOP single', weight: '120', reps: '1', rpe: '9' }, { label: 'Back-off', weight: '110', reps: '4', rpe: '8' }, { label: 'Back-off', weight: '110', reps: '3', rpe: '8' }], targetSets: '4', targetReps: '2/1/4/3', targetWeight: '115/120/110/110 kg', rpe: '8', note: 'Vlna (zapiš top/overload sérii): Nájezd 115×2 → TOP single 120×1 → Back-off 110×4 → Back-off 110×3' },
      { id: 'spoto', name: 'Spoto press (2–3 cm nad hrudí) — variace na start z prsu', category: 'accessory', targetSets: '3', targetReps: '6', targetWeight: '102.5', note: 'Cílí slabinu (tlak z prsu). Bez odrazu. Rotuje po blocích.' },
      { id: 'triceps-skull', name: 'Skull crusher / JM press', category: 'isolation', targetSets: '3', targetReps: '10–12', targetWeight: 'střední', note: 'Náhrada dipů – triceps na lockout, šetří ramena. Rotuje po blocích.' },
      { id: 'pullup', name: 'Weighted pull-up (podhmat úzko – BICEPS)', category: 'accessory', targetSets: '3', targetReps: '8', note: 'Tvůj pull-up #1 – biceps varianta. Každý push den. Úchop rotuje.' },
      { id: 'bicep-curl', name: 'Bicepsový zdvih (EZ osa)', category: 'isolation', targetSets: '3', targetReps: '10–12', targetWeight: 'střední', note: 'Biceps. Varianta rotuje.' },
      { id: 'face-pulls', name: 'Face pull (jen objemový týden)', category: 'prevention', targetSets: '3', targetReps: '15–20', targetWeight: 'lehká', note: 'Zdraví ramen – nahrazuje objem, co dřív dělaly dipy.' },
      { id: 'ab-wheel', name: 'Ab wheel / hanging leg raise', category: 'core', targetSets: '3', targetReps: '10–12', note: 'Břicho.' },
    ]),
    npWedHiit(),
    npTueRest(),
    npStrength(NP_TAH, [
      { id: 'deadlift', name: 'Deadlift (Konvenční)', nameShort: 'Deadlift', category: 'main', setPlan: [{ label: 'Nájezd', weight: '207.5', reps: '2', rpe: '8' }, { label: 'TOP single', weight: '217.5', reps: '1', rpe: '9' }, { label: 'Back-off', weight: '200', reps: '4', rpe: '8' }], targetSets: '3', targetReps: '2/1/4', targetWeight: '207.5/217.5/200 kg', rpe: '8', note: 'Vlna (zapiš top/overload sérii): Nájezd 207.5×2 → TOP single 217.5×1 → Back-off 200×4' },
      { id: 'pendlay-row', name: 'Pendlay row (z podlahy) — silná záda = silný tah', category: 'accessory', targetSets: '3', targetReps: '8–10', targetWeight: '82.5', note: 'Hlavní stavitel zad. Rotuje po blocích, střídá síla/objem.' },
      { id: 'pullup-back', name: 'Weighted pull-up (nadhmat široko – ZÁDA)', category: 'accessory', targetSets: '3', targetReps: '8', note: 'Tvůj pull-up #2 – zádová varianta. Každý pull den. Úchop rotuje.' },
      { id: 'bicep-curl-2', name: 'Bicepsový zdvih (kladívkový (hammer)) — 2. expozice', category: 'isolation', targetSets: '3', targetReps: '8–10', targetWeight: 'střední', note: 'Biceps podruhé v týdnu. Varianta rotuje.' },
      { id: 'ab-wheel-dl', name: 'Ab wheel / hanging leg raise', category: 'core', targetSets: '3', targetReps: '10–12', note: 'Břicho.' },
    ]),
    npSatHiit(),
    npFriRest(),
  ],
};

const np11: Week = {
  number: 11, label: 'W11 – Intenzifikace', dateFrom: '2026-11-09', dateTo: '2026-11-15',
  phase: 'Blok C — Intenzifikace', phaseKey: 'phase3',
  description: 'Nejtěžší tréninkový týden – singly 97 %. 125 kg jako těžší top single.',
  days: [
    npStrength(NP_DREP, [
      { id: 'squat', name: 'Back Squat (Low Bar)', nameShort: 'Back Squat', category: 'main', setPlan: [{ label: 'Nájezd', weight: '170', reps: '2', rpe: '8-9' }, { label: 'TOP single', weight: '180', reps: '1', rpe: '9' }, { label: 'Back-off', weight: '162.5', reps: '3', rpe: '8' }, { label: 'Back-off', weight: '162.5', reps: '3', rpe: '8' }], targetSets: '4', targetReps: '2/1/3/3', targetWeight: '170/180/162.5/162.5 kg', rpe: '8-9', note: 'Vlna (zapiš top/overload sérii): Nájezd 170×2 → TOP single 180×1 → Back-off 162.5×3 → Back-off 162.5×3' },
      { id: 'pause-squat', name: 'Pauzový dřep (2 s) — variace (na díru — ostří techniku k testu)', category: 'accessory', targetSets: '3', targetReps: '3', targetWeight: '147.5', note: 'Tvá 5.–7. „hlavní“ série na dřep. Sticking point.' },
      { id: 'leg-press', name: 'Leg press (stroj)', category: 'accessory', targetSets: '4', targetReps: '6–8', targetWeight: 'stroj střední–těžká, RPE 8', note: 'quad bez axiálního zatížení — fatigue mgmt (Israetel s. 93). Rotuje po blocích. Nízký–střední objem – nohy šetříme; když je readiness nízký, tenhle slot ubereš první.' },
      { id: 'ab-wheel', name: 'Ab wheel / hanging leg raise', category: 'core', targetSets: '3', targetReps: '10–12', note: 'Břicho.' },
      { id: 'pallof', name: 'Pallof press (anti-rotace)', category: 'core', targetSets: '2', targetReps: '10/str.', targetWeight: 'lehká', note: 'Core stabilita, nízká únava.' },
    ]),
    npStrength(NP_BENCH, [
      { id: 'bench', name: 'Bench Press (Comp.)', nameShort: 'Bench Press', category: 'main', setPlan: [{ label: 'Nájezd', weight: '117.5', reps: '2', rpe: '8-9' }, { label: 'TOP single', weight: '122.5', reps: '1', rpe: '9' }, { label: 'Back-off', weight: '112.5', reps: '3', rpe: '8' }, { label: 'Back-off', weight: '112.5', reps: '3', rpe: '8' }], targetSets: '4', targetReps: '2/1/3/3', targetWeight: '117.5/122.5/112.5/112.5 kg', rpe: '8-9', note: 'Vlna (zapiš top/overload sérii): Nájezd 117.5×2 → TOP single 122.5×1 → Back-off 112.5×3 → Back-off 112.5×3' },
      { id: 'pin-press', name: 'Pin press (z kolíků z prsu) — variace na start z prsu', category: 'accessory', targetSets: '3', targetReps: '4', targetWeight: '107.5', note: 'Cílí slabinu (tlak z prsu). Bez odrazu. Rotuje po blocích.' },
      { id: 'triceps-skull', name: 'Skull crusher / JM press', category: 'isolation', targetSets: '3', targetReps: '8–10', targetWeight: 'střední', note: 'Náhrada dipů – triceps na lockout, šetří ramena. Rotuje po blocích.' },
      { id: 'pullup', name: 'Weighted pull-up (podhmat úzko – BICEPS)', category: 'accessory', targetSets: '3', targetReps: '5', targetWeight: '+5–10 kg', note: 'Tvůj pull-up #1 – biceps varianta. Každý push den. Úchop rotuje.' },
      { id: 'bicep-curl', name: 'Bicepsový zdvih (EZ osa)', category: 'isolation', targetSets: '3', targetReps: '6–8', targetWeight: 'střední', note: 'Biceps. Varianta rotuje.' },
      { id: 'ab-wheel', name: 'Ab wheel / hanging leg raise', category: 'core', targetSets: '3', targetReps: '10–12', note: 'Břicho.' },
    ]),
    npWedHiit(),
    npTueRest(),
    npStrength(NP_TAH, [
      { id: 'deadlift', name: 'Deadlift (Konvenční)', nameShort: 'Deadlift', category: 'main', setPlan: [{ label: 'Nájezd', weight: '212.5', reps: '2', rpe: '8-9' }, { label: 'TOP single', weight: '222.5', reps: '1', rpe: '9' }, { label: 'Back-off', weight: '202.5', reps: '3', rpe: '8' }], targetSets: '3', targetReps: '2/1/3', targetWeight: '212.5/222.5/202.5 kg', rpe: '8-9', note: 'Vlna (zapiš top/overload sérii): Nájezd 212.5×2 → TOP single 222.5×1 → Back-off 202.5×3' },
      { id: 'pendlay-row', name: 'Pendlay row (z podlahy) — silná záda = silný tah', category: 'accessory', targetSets: '4', targetReps: '5', targetWeight: '97.5', note: 'Hlavní stavitel zad. Rotuje po blocích, střídá síla/objem.' },
      { id: 'pullup-back', name: 'Weighted pull-up (nadhmat široko – ZÁDA)', category: 'accessory', targetSets: '3', targetReps: '5', targetWeight: '+5–10 kg', note: 'Tvůj pull-up #2 – zádová varianta. Každý pull den. Úchop rotuje.' },
      { id: 'bicep-curl-2', name: 'Bicepsový zdvih (kladívkový (hammer)) — 2. expozice', category: 'isolation', targetSets: '3', targetReps: '8–10', targetWeight: 'střední', note: 'Biceps podruhé v týdnu. Varianta rotuje.' },
      { id: 'nordic-curls', name: 'Nordic curl (jen silový týden)', category: 'prevention', targetSets: '3', targetReps: '4–6', note: 'Prevence hamstringů, rotuje. V objemovém týdnu vynech – nohy fried před sobotním HIIT.' },
      { id: 'ab-wheel-dl', name: 'Ab wheel / hanging leg raise', category: 'core', targetSets: '3', targetReps: '10–12', note: 'Břicho.' },
    ]),
    npSatHiit(),
    npFriRest(),
  ],
};

const np12: Week = {
  number: 12, label: 'W12 – Taper', dateFrom: '2026-11-16', dateTo: '2026-11-22',
  phase: 'Taper', phaseKey: 'phase4',
  description: 'Taper −60 % objemu, intenzita zachována. Nácvik openerů. Únava odchází.',
  days: [
    npStrength(NP_DREP, [
      { id: 'squat', name: 'Back Squat (Low Bar)', nameShort: 'Back Squat', category: 'main', setPlan: [{ label: 'Opener', weight: '167.5', reps: '1', rpe: '7' }, { label: 'Druhá', weight: '157.5', reps: '2', rpe: '7' }, { label: 'Objem', weight: '147.5', reps: '3', rpe: '7' }], targetSets: '3', targetReps: '1/2/3', targetWeight: '167.5/157.5/147.5 kg', rpe: '7', note: 'Vlna (zapiš top/overload sérii): Opener 167.5×1 → Druhá 157.5×2 → Objem 147.5×3' },
      { id: 'pause-squat', name: 'Pauzový dřep (2 s) — variace (na díru — ostří techniku k testu)', category: 'accessory', targetSets: '3', targetReps: '3', targetWeight: '147.5', note: 'Tvá 5.–7. „hlavní“ série na dřep. Sticking point.' },
      { id: 'leg-press', name: 'Leg press (stroj)', category: 'accessory', targetSets: '3', targetReps: '10–12', targetWeight: 'stroj střední–těžká, RPE 8', note: 'quad bez axiálního zatížení — fatigue mgmt (Israetel s. 93). Rotuje po blocích. Nízký–střední objem – nohy šetříme; když je readiness nízký, tenhle slot ubereš první.' },
      { id: 'ab-wheel', name: 'Ab wheel / hanging leg raise', category: 'core', targetSets: '3', targetReps: '10–12', note: 'Břicho.' },
      { id: 'pallof', name: 'Pallof press (anti-rotace)', category: 'core', targetSets: '2', targetReps: '10/str.', targetWeight: 'lehká', note: 'Core stabilita, nízká únava.' },
    ]),
    npStrength(NP_BENCH, [
      { id: 'bench', name: 'Bench Press (Comp.)', nameShort: 'Bench Press', category: 'main', setPlan: [{ label: 'Opener', weight: '115', reps: '1', rpe: '7' }, { label: 'Druhá', weight: '107.5', reps: '2', rpe: '7' }, { label: 'Objem', weight: '102.5', reps: '3', rpe: '7' }], targetSets: '3', targetReps: '1/2/3', targetWeight: '115/107.5/102.5 kg', rpe: '7', note: 'Vlna (zapiš top/overload sérii): Opener 115×1 → Druhá 107.5×2 → Objem 102.5×3' },
      { id: 'spoto', name: 'Spoto press (2–3 cm nad hrudí) — variace na start z prsu', category: 'accessory', targetSets: '3', targetReps: '6', targetWeight: '102.5', note: 'Cílí slabinu (tlak z prsu). Bez odrazu. Rotuje po blocích.' },
      { id: 'triceps-skull', name: 'Skull crusher / JM press', category: 'isolation', targetSets: '3', targetReps: '10–12', targetWeight: 'střední', note: 'Náhrada dipů – triceps na lockout, šetří ramena. Rotuje po blocích.' },
      { id: 'pullup', name: 'Weighted pull-up (podhmat úzko – BICEPS)', category: 'accessory', targetSets: '3', targetReps: '8', note: 'Tvůj pull-up #1 – biceps varianta. Každý push den. Úchop rotuje.' },
      { id: 'bicep-curl', name: 'Bicepsový zdvih (EZ osa)', category: 'isolation', targetSets: '3', targetReps: '10–12', targetWeight: 'střední', note: 'Biceps. Varianta rotuje.' },
      { id: 'face-pulls', name: 'Face pull (jen objemový týden)', category: 'prevention', targetSets: '3', targetReps: '15–20', targetWeight: 'lehká', note: 'V silovém týdnu vynech.' },
      { id: 'ab-wheel', name: 'Ab wheel / hanging leg raise', category: 'core', targetSets: '3', targetReps: '10–12', note: 'Břicho.' },
    ]),
    npWedHiit(),
    npTueRest(),
    npStrength(NP_TAH, [
      { id: 'deadlift', name: 'Deadlift (Konvenční)', nameShort: 'Deadlift', category: 'main', setPlan: [{ label: 'Opener', weight: '207.5', reps: '1', rpe: '7' }, { label: 'Druhá', weight: '195', reps: '2', rpe: '7' }, { label: 'Objem', weight: '185', reps: '3', rpe: '7' }], targetSets: '3', targetReps: '1/2/3', targetWeight: '207.5/195/185 kg', rpe: '7', note: 'Vlna (zapiš top/overload sérii): Opener 207.5×1 → Druhá 195×2 → Objem 185×3' },
      { id: 'pendlay-row', name: 'Pendlay row (z podlahy) — silná záda = silný tah', category: 'accessory', targetSets: '3', targetReps: '8–10', targetWeight: '82.5', note: 'Hlavní stavitel zad. Rotuje po blocích, střídá síla/objem.' },
      { id: 'pullup-back', name: 'Weighted pull-up (nadhmat široko – ZÁDA)', category: 'accessory', targetSets: '3', targetReps: '8', note: 'Tvůj pull-up #2 – zádová varianta. Každý pull den. Úchop rotuje.' },
      { id: 'bicep-curl-2', name: 'Bicepsový zdvih (kladívkový (hammer)) — 2. expozice', category: 'isolation', targetSets: '3', targetReps: '8–10', targetWeight: 'střední', note: 'Biceps podruhé v týdnu. Varianta rotuje.' },
      { id: 'ab-wheel-dl', name: 'Ab wheel / hanging leg raise', category: 'core', targetSets: '3', targetReps: '10–12', note: 'Břicho.' },
    ]),
    npSatHiit(),
    npFriRest(),
  ],
};

// ===== Prosinec 2026 – měsíc na těžké váhy (přidáno 26. 11. 2026) =====
// 3. 12.: T14 deload (jen tah 215×1), trojky T15–T18, T19 openery (půlmaraton přesunut na 20. 3. 2027, běhy St + bonus So v COROSu), test T20 (11.–17. 1. 2027). Cíle: bench 125×3, dřep 185×3 dva týdny → 190, tah 230.
const np13: Week = {
  number: 13, label: 'W13 – Most do prosince', dateFrom: '2026-11-23', dateTo: '2026-11-29',
  phase: 'Blok D — Most', phaseKey: 'phase3',
  description: 'Test maxim posunut na leden. Bench 120×1 bez tlačení (hotovo 23. 11.), tah a dřep trojky.',
  days: [
    npStrength(NP_DREP, [
      { id: 'squat', name: 'Back Squat (Low Bar)', nameShort: 'Back Squat', category: 'main', setPlan: [{ label: 'TOP', weight: '167.5', reps: '3', rpe: '8' }, { label: 'TOP', weight: '167.5', reps: '3', rpe: '8' }, { label: 'TOP', weight: '167.5', reps: '3', rpe: '8' }, { label: 'Back-off', weight: '155', reps: '5', rpe: '7' }, { label: 'Back-off', weight: '155', reps: '5', rpe: '7' }], targetSets: '5', targetReps: '3/3/3/5/5', targetWeight: '167.5/167.5/167.5/155/155 kg', rpe: '8', note: 'Most – trojky. Postup: 167.5×3 (TOP) → 167.5×3 (TOP) → 167.5×3 (TOP) → 155×5 (Back-off) → 155×5 (Back-off)' },
      { id: 'pause-squat', name: 'Pauzový dřep (2 s) — variace', category: 'accessory', targetSets: '2', targetReps: '3', targetWeight: '145', note: 'Technika v díře.' },
      { id: 'ab-wheel', name: 'Ab wheel / hanging leg raise', category: 'core', targetSets: '3', targetReps: '10–12', note: 'Břicho.' },
      { id: 'pallof', name: 'Pallof press (anti-rotace)', category: 'core', targetSets: '2', targetReps: '10/str.', targetWeight: 'lehká', note: 'Core stabilita, nízká únava.' },
    ]),
    npStrength(NP_BENCH, [
      { id: 'bench', name: 'Bench Press (Comp.)', nameShort: 'Bench Press', category: 'main', setPlan: [{ label: 'Nájezd', weight: '110', reps: '1', rpe: '7' }, { label: 'TOP single', weight: '120', reps: '1', rpe: '8' }], targetSets: '2', targetReps: '1/1', targetWeight: '110/120 kg', rpe: '7', note: 'Hotovo 23. 11.: 120×1 bez tlačení na maximum. Postup: 110×1 (Nájezd) → 120×1 (TOP single)' },
      { id: 'ab-wheel', name: 'Ab wheel / hanging leg raise', category: 'core', targetSets: '3', targetReps: '10–12', note: 'Břicho.' },
    ]),
    npWedHiit(),
    npTueRest(),
    npStrength(NP_TAH, [
      { id: 'deadlift', name: 'Deadlift (Konvenční)', nameShort: 'Deadlift', category: 'main', setPlan: [{ label: 'TOP', weight: '210', reps: '3', rpe: '7.5' }, { label: 'TOP', weight: '210', reps: '3', rpe: '7.5' }], targetSets: '2', targetReps: '3/3', targetWeight: '210/210 kg', rpe: '7.5', note: 'Most – trojky. Postup: 210×3 (TOP) → 210×3 (TOP)' },
      { id: 'pendlay-row', name: 'Pendlay row (z podlahy) — silná záda = silný tah', category: 'accessory', targetSets: '3', targetReps: '5', targetWeight: '95', note: 'Hlavní stavitel zad. Střídá síla/objem.' },
      { id: 'pullup-back', name: 'Weighted pull-up (nadhmat široko – ZÁDA)', category: 'accessory', targetSets: '3', targetReps: '5', targetWeight: '+5–10 kg', note: 'Pull-up #2 – záda. Každý tah.' },
      { id: 'ab-wheel-dl', name: 'Ab wheel / hanging leg raise', category: 'core', targetSets: '3', targetReps: '10–12', note: 'Břicho.' },
    ]),
    npSatHiit(),
    npFriRest(),
  ],
};

const np14: Week = {
  number: 14, label: 'W14 – Deload', dateFrom: '2026-11-30', dateTo: '2026-12-06',
  phase: 'Deload', phaseKey: 'deload', isDeload: true,
  description: 'Pondělí 30. 11. odjeto podle původního plánu (bench 115×3×3). Od čtvrtka deload na tvoje přání: tah jen 215×1, v neděli dřep lehce. Trojky začínají 7. 12.',
  days: [
    npStrength(NP_DREP, [
      { id: 'squat', name: 'Back Squat (Low Bar)', nameShort: 'Back Squat', category: 'main', setPlan: [{ label: 'Deload', weight: '140', reps: '5', rpe: '6' }, { label: 'Deload', weight: '140', reps: '5', rpe: '6' }, { label: 'Deload', weight: '140', reps: '5', rpe: '6' }], targetSets: '3', targetReps: '5/5/5', targetWeight: '140/140/140 kg', rpe: '6', note: 'Deload. Postup: 140×5 (Deload) → 140×5 (Deload) → 140×5 (Deload)' },
      { id: 'ab-wheel', name: 'Ab wheel / hanging leg raise', category: 'core', targetSets: '2', targetReps: '10–12', note: 'Břicho.' },
    ]),
    npStrength(NP_BENCH, [
      { id: 'bench', name: 'Bench Press (Comp.)', nameShort: 'Bench Press', category: 'main', setPlan: [{ label: 'TOP', weight: '115', reps: '3', rpe: '8' }, { label: 'TOP', weight: '115', reps: '3', rpe: '8' }, { label: 'TOP', weight: '115', reps: '3', rpe: '8' }, { label: 'Back-off', weight: '105', reps: '6', rpe: '7' }, { label: 'Back-off', weight: '105', reps: '6', rpe: '7' }], targetSets: '5', targetReps: '3/3/3/6/6', targetWeight: '115/115/115/105/105 kg', rpe: '8', note: 'Odjeto 30. 11. ještě podle původního plánu, deload až od čtvrtka. Postup: 115×3 (TOP) → 115×3 (TOP) → 115×3 (TOP) → 105×6 (Back-off) → 105×6 (Back-off)' },
      { id: 'pin-press', name: 'Pin press (z kolíků z prsu) — variace na start z prsu', category: 'accessory', targetSets: '2', targetReps: '5', targetWeight: '105', note: 'Start z prsu bez odrazu.' },
      { id: 'pullup', name: 'Weighted pull-up (podhmat úzko – BICEPS)', category: 'accessory', targetSets: '3', targetReps: '5', targetWeight: '+5–10 kg', note: 'Pull-up #1 – biceps. Každý bench den.' },
      { id: 'bicep-curl', name: 'Bicepsový zdvih (EZ osa)', category: 'isolation', targetSets: '2', targetReps: '8', targetWeight: 'střední', note: 'Biceps.' },
      { id: 'ab-wheel', name: 'Ab wheel / hanging leg raise', category: 'core', targetSets: '3', targetReps: '10–12', note: 'Břicho.' },
    ]),
    npWedHiit(),
    npTueRest(),
    npStrength(NP_TAH, [
      { id: 'deadlift', name: 'Deadlift (Konvenční)', nameShort: 'Deadlift', category: 'main', setPlan: [{ label: 'Single', weight: '215', reps: '1', rpe: '8' }], targetSets: '1', targetReps: '1', targetWeight: '215 kg', rpe: '8', note: 'Jen 215×1 (3. 12.), na tah nic dalšího. Postup: 215×1 (Single)' },
      { id: 'pullup-back', name: 'Weighted pull-up (nadhmat široko – ZÁDA)', category: 'accessory', targetSets: '2', targetReps: '6', note: 'Pull-up #2 – záda. Každý tah.' },
      { id: 'ab-wheel-dl', name: 'Ab wheel / hanging leg raise', category: 'core', targetSets: '2', targetReps: '10–12', note: 'Břicho.' },
    ]),
    npSatHiit(),
    npFriRest(),
  ],
};

const np15: Week = {
  number: 15, label: 'W15 – Těžké trojky', dateFrom: '2026-12-07', dateTo: '2026-12-13',
  phase: 'Blok D — Prosinec', phaseKey: 'phase3',
  description: 'Start trojek po deloadu. Top série RPE 8, back-offy RPE 7. Silový týden doplňků.',
  days: [
    npStrength(NP_DREP, [
      { id: 'squat', name: 'Back Squat (Low Bar)', nameShort: 'Back Squat', category: 'main', setPlan: [{ label: 'TOP', weight: '172.5', reps: '3', rpe: '8' }, { label: 'TOP', weight: '172.5', reps: '3', rpe: '8' }, { label: 'TOP', weight: '172.5', reps: '3', rpe: '8' }, { label: 'Back-off', weight: '157.5', reps: '5', rpe: '7' }, { label: 'Back-off', weight: '157.5', reps: '5', rpe: '7' }], targetSets: '5', targetReps: '3/3/3/5/5', targetWeight: '172.5/172.5/172.5/157.5/157.5 kg', rpe: '8', note: 'Cesta k 185×3. Postup: 172.5×3 (TOP) → 172.5×3 (TOP) → 172.5×3 (TOP) → 157.5×5 (Back-off) → 157.5×5 (Back-off)' },
      { id: 'pause-squat', name: 'Pauzový dřep (2 s) — variace', category: 'accessory', targetSets: '3', targetReps: '3', targetWeight: '147.5', note: 'Technika v díře.' },
      { id: 'leg-press', name: 'Leg press (stroj)', category: 'accessory', targetSets: '4', targetReps: '6–8', targetWeight: 'stroj střední–těžká, RPE 8', note: 'Quad bez osy. Při nízkém readiness vynech.' },
      { id: 'ab-wheel', name: 'Ab wheel / hanging leg raise', category: 'core', targetSets: '3', targetReps: '10–12', note: 'Břicho.' },
      { id: 'pallof', name: 'Pallof press (anti-rotace)', category: 'core', targetSets: '2', targetReps: '10/str.', targetWeight: 'lehká', note: 'Core stabilita, nízká únava.' },
    ]),
    npStrength(NP_BENCH, [
      { id: 'bench', name: 'Bench Press (Comp.)', nameShort: 'Bench Press', category: 'main', setPlan: [{ label: 'TOP', weight: '115', reps: '3', rpe: '8' }, { label: 'TOP', weight: '115', reps: '3', rpe: '8' }, { label: 'TOP', weight: '115', reps: '3', rpe: '8' }, { label: 'Back-off', weight: '105', reps: '6', rpe: '7' }, { label: 'Back-off', weight: '105', reps: '6', rpe: '7' }], targetSets: '5', targetReps: '3/3/3/6/6', targetWeight: '115/115/115/105/105 kg', rpe: '8', note: 'Cíl 125×3. Postup: 115×3 (TOP) → 115×3 (TOP) → 115×3 (TOP) → 105×6 (Back-off) → 105×6 (Back-off)' },
      { id: 'pin-press', name: 'Pin press (z kolíků z prsu) — variace na start z prsu', category: 'accessory', targetSets: '3', targetReps: '4', targetWeight: '107.5', note: 'Start z prsu bez odrazu.' },
      { id: 'triceps-skull', name: 'Skull crusher / JM press', category: 'isolation', targetSets: '3', targetReps: '8–10', targetWeight: 'střední', note: 'Triceps na zamčení, místo dipů.' },
      { id: 'pullup', name: 'Weighted pull-up (podhmat úzko – BICEPS)', category: 'accessory', targetSets: '3', targetReps: '5', targetWeight: '+5–10 kg', note: 'Pull-up #1 – biceps. Každý bench den.' },
      { id: 'bicep-curl', name: 'Bicepsový zdvih (EZ osa)', category: 'isolation', targetSets: '3', targetReps: '6–8', targetWeight: 'střední', note: 'Biceps.' },
      { id: 'ab-wheel', name: 'Ab wheel / hanging leg raise', category: 'core', targetSets: '3', targetReps: '10–12', note: 'Břicho.' },
    ]),
    npWedHiit(),
    npTueRest(),
    npStrength(NP_TAH, [
      { id: 'deadlift', name: 'Deadlift (Konvenční)', nameShort: 'Deadlift', category: 'main', setPlan: [{ label: 'TOP', weight: '215', reps: '3', rpe: '8' }, { label: 'TOP', weight: '215', reps: '3', rpe: '8' }], targetSets: '2', targetReps: '3/3', targetWeight: '215/215 kg', rpe: '8', note: 'Cíl 230 jako normál. Postup: 215×3 (TOP) → 215×3 (TOP)' },
      { id: 'pendlay-row', name: 'Pendlay row (z podlahy) — silná záda = silný tah', category: 'accessory', targetSets: '4', targetReps: '5', targetWeight: '97.5', note: 'Hlavní stavitel zad. Střídá síla/objem.' },
      { id: 'pullup-back', name: 'Weighted pull-up (nadhmat široko – ZÁDA)', category: 'accessory', targetSets: '3', targetReps: '5', targetWeight: '+5–10 kg', note: 'Pull-up #2 – záda. Každý tah.' },
      { id: 'bicep-curl-2', name: 'Bicepsový zdvih (kladívkový (hammer)) — 2. expozice', category: 'isolation', targetSets: '3', targetReps: '8–10', targetWeight: 'střední', note: 'Biceps podruhé v týdnu.' },
      { id: 'nordic-curls', name: 'Nordic curl (jen silový týden)', category: 'prevention', targetSets: '3', targetReps: '4–6', note: 'Prevence hamstringů.' },
      { id: 'ab-wheel-dl', name: 'Ab wheel / hanging leg raise', category: 'core', targetSets: '3', targetReps: '10–12', note: 'Břicho.' },
    ]),
    npSatHiit(),
    npFriRest(),
  ],
};

const np16: Week = {
  number: 16, label: 'W16 – Těžké trojky', dateFrom: '2026-12-14', dateTo: '2026-12-20',
  phase: 'Blok D — Prosinec', phaseKey: 'phase3',
  description: 'NOVÝ REŽIM: Po nohy, Ne bench. Přechod: Ne 13. 12. dřep a hned Po 14. 12. zase nohy. +2,5–5 kg na stejné trojky. Když minulý týden šlo nad RPE 8, váhu nepřidávej a zopakuj. Objemový týden doplňků.',
  days: [
    npStrength(NP_DREP_PO, [
      { id: 'squat', name: 'Back Squat (Low Bar)', nameShort: 'Back Squat', category: 'main', setPlan: [{ label: 'TOP', weight: '177.5', reps: '3', rpe: '8.5' }, { label: 'TOP', weight: '177.5', reps: '3', rpe: '8.5' }, { label: 'Back-off', weight: '160', reps: '5', rpe: '7' }], targetSets: '3', targetReps: '3/3/5', targetWeight: '177.5/177.5/160 kg', rpe: '8.5', note: 'Cesta k 185×3. Postup: 177.5×3 (TOP) → 177.5×3 (TOP) → 160×5 (Back-off)' },
      { id: 'pause-squat', name: 'Pauzový dřep (2 s) — variace', category: 'accessory', targetSets: '3', targetReps: '5', targetWeight: '137.5', note: 'Technika v díře.' },
      { id: 'leg-press', name: 'Leg press (stroj)', category: 'accessory', targetSets: '3', targetReps: '10–12', targetWeight: 'stroj střední–těžká, RPE 8', note: 'Quad bez osy. Při nízkém readiness vynech.' },
      { id: 'ab-wheel', name: 'Ab wheel / hanging leg raise', category: 'core', targetSets: '3', targetReps: '10–12', note: 'Břicho.' },
      { id: 'pallof', name: 'Pallof press (anti-rotace)', category: 'core', targetSets: '2', targetReps: '10/str.', targetWeight: 'lehká', note: 'Core stabilita, nízká únava.' },
    ]),
    npStrength(NP_BENCH_NE, [
      { id: 'bench', name: 'Bench Press (Comp.)', nameShort: 'Bench Press', category: 'main', setPlan: [{ label: 'TOP', weight: '117.5', reps: '3', rpe: '8' }, { label: 'TOP', weight: '117.5', reps: '3', rpe: '8' }, { label: 'TOP', weight: '117.5', reps: '3', rpe: '8' }, { label: 'Back-off', weight: '105', reps: '6', rpe: '7' }, { label: 'Back-off', weight: '105', reps: '6', rpe: '7' }], targetSets: '5', targetReps: '3/3/3/6/6', targetWeight: '117.5/117.5/117.5/105/105 kg', rpe: '8', note: 'Cíl 125×3. Postup: 117.5×3 (TOP) → 117.5×3 (TOP) → 117.5×3 (TOP) → 105×6 (Back-off) → 105×6 (Back-off)' },
      { id: 'spoto', name: 'Spoto press (2–3 cm nad hrudí) — variace na start z prsu', category: 'accessory', targetSets: '3', targetReps: '6', targetWeight: '102.5', note: 'Start z prsu bez odrazu.' },
      { id: 'triceps-skull', name: 'Skull crusher / JM press', category: 'isolation', targetSets: '3', targetReps: '10–12', targetWeight: 'střední', note: 'Triceps na zamčení, místo dipů.' },
      { id: 'pullup', name: 'Weighted pull-up (podhmat úzko – BICEPS)', category: 'accessory', targetSets: '3', targetReps: '8', note: 'Pull-up #1 – biceps. Každý bench den.' },
      { id: 'bicep-curl', name: 'Bicepsový zdvih (EZ osa)', category: 'isolation', targetSets: '3', targetReps: '10–12', targetWeight: 'střední', note: 'Biceps.' },
      { id: 'face-pulls', name: 'Face pull (jen objemový týden)', category: 'prevention', targetSets: '3', targetReps: '15–20', targetWeight: 'lehká', note: 'Zdraví ramen.' },
      { id: 'ab-wheel', name: 'Ab wheel / hanging leg raise', category: 'core', targetSets: '3', targetReps: '10–12', note: 'Břicho.' },
    ]),
    npWedHiit(),
    npTueRest(),
    npStrength(NP_TAH, [
      { id: 'deadlift', name: 'Deadlift (Konvenční)', nameShort: 'Deadlift', category: 'main', setPlan: [{ label: 'TOP', weight: '220', reps: '3', rpe: '8' }, { label: 'TOP', weight: '220', reps: '3', rpe: '8' }], targetSets: '2', targetReps: '3/3', targetWeight: '220/220 kg', rpe: '8', note: 'Cíl 230 jako normál. Postup: 220×3 (TOP) → 220×3 (TOP)' },
      { id: 'pendlay-row', name: 'Pendlay row (z podlahy) — silná záda = silný tah', category: 'accessory', targetSets: '3', targetReps: '8–10', targetWeight: '82.5', note: 'Hlavní stavitel zad. Střídá síla/objem.' },
      { id: 'pullup-back', name: 'Weighted pull-up (nadhmat široko – ZÁDA)', category: 'accessory', targetSets: '3', targetReps: '8', note: 'Pull-up #2 – záda. Každý tah.' },
      { id: 'bicep-curl-2', name: 'Bicepsový zdvih (kladívkový (hammer)) — 2. expozice', category: 'isolation', targetSets: '3', targetReps: '8–10', targetWeight: 'střední', note: 'Biceps podruhé v týdnu.' },
      { id: 'ab-wheel-dl', name: 'Ab wheel / hanging leg raise', category: 'core', targetSets: '3', targetReps: '10–12', note: 'Břicho.' },
    ]),
    npSatHiit(),
    npFriRest(),
  ],
};

const np17: Week = {
  number: 17, label: 'W17 – Nejtěžší týden', dateFrom: '2026-12-21', dateTo: '2026-12-27',
  phase: 'Blok D — Prosinec', phaseKey: 'phase3',
  description: 'Klíčový týden: tah 225×3 + 230×1, dřep 185×3 poprvé. Čt 24. 12. Štědrý den – tah ráno, nebo St 23. 12. místo HIIT.',
  days: [
    npStrength(NP_DREP_PO, [
      { id: 'squat', name: 'Back Squat (Low Bar)', nameShort: 'Back Squat', category: 'main', setPlan: [{ label: 'TOP – 1. týden', weight: '185', reps: '3', rpe: '9' }, { label: 'Back-off', weight: '162.5', reps: '3', rpe: '7' }, { label: 'Back-off', weight: '162.5', reps: '3', rpe: '7' }], targetSets: '3', targetReps: '3/3/3', targetWeight: '185/162.5/162.5 kg', rpe: '9', note: '185×3 poprvé. Nevyjde → příští týden znovu. Postup: 185×3 (TOP – 1. týden) → 162.5×3 (Back-off) → 162.5×3 (Back-off)' },
      { id: 'pause-squat', name: 'Pauzový dřep (2 s) — variace', category: 'accessory', targetSets: '3', targetReps: '3', targetWeight: '147.5', note: 'Technika v díře.' },
      { id: 'leg-press', name: 'Leg press (stroj)', category: 'accessory', targetSets: '4', targetReps: '6–8', targetWeight: 'stroj střední–těžká, RPE 8', note: 'Quad bez osy. Při nízkém readiness vynech.' },
      { id: 'ab-wheel', name: 'Ab wheel / hanging leg raise', category: 'core', targetSets: '3', targetReps: '10–12', note: 'Břicho.' },
      { id: 'pallof', name: 'Pallof press (anti-rotace)', category: 'core', targetSets: '2', targetReps: '10/str.', targetWeight: 'lehká', note: 'Core stabilita, nízká únava.' },
    ]),
    npStrength(NP_BENCH_NE, [
      { id: 'bench', name: 'Bench Press (Comp.)', nameShort: 'Bench Press', category: 'main', setPlan: [{ label: 'TOP', weight: '120', reps: '3', rpe: '8.5' }, { label: 'TOP', weight: '120', reps: '3', rpe: '8.5' }, { label: 'TOP', weight: '120', reps: '3', rpe: '8.5' }, { label: 'Back-off', weight: '107.5', reps: '5', rpe: '7' }, { label: 'Back-off', weight: '107.5', reps: '5', rpe: '7' }], targetSets: '5', targetReps: '3/3/3/5/5', targetWeight: '120/120/120/107.5/107.5 kg', rpe: '8.5', note: 'Cíl 125×3. Postup: 120×3 (TOP) → 120×3 (TOP) → 120×3 (TOP) → 107.5×5 (Back-off) → 107.5×5 (Back-off)' },
      { id: 'pin-press', name: 'Pin press (z kolíků z prsu) — variace na start z prsu', category: 'accessory', targetSets: '3', targetReps: '4', targetWeight: '107.5', note: 'Start z prsu bez odrazu.' },
      { id: 'triceps-skull', name: 'Skull crusher / JM press', category: 'isolation', targetSets: '3', targetReps: '8–10', targetWeight: 'střední', note: 'Triceps na zamčení, místo dipů.' },
      { id: 'pullup', name: 'Weighted pull-up (podhmat úzko – BICEPS)', category: 'accessory', targetSets: '3', targetReps: '5', targetWeight: '+5–10 kg', note: 'Pull-up #1 – biceps. Každý bench den.' },
      { id: 'bicep-curl', name: 'Bicepsový zdvih (EZ osa)', category: 'isolation', targetSets: '3', targetReps: '6–8', targetWeight: 'střední', note: 'Biceps.' },
      { id: 'ab-wheel', name: 'Ab wheel / hanging leg raise', category: 'core', targetSets: '3', targetReps: '10–12', note: 'Břicho.' },
    ]),
    npWedHiit(),
    npTueRest(),
    npStrength(NP_TAH, [
      { id: 'deadlift', name: 'Deadlift (Konvenční)', nameShort: 'Deadlift', category: 'main', setPlan: [{ label: 'TOP', weight: '225', reps: '3', rpe: '8.5' }, { label: 'Single', weight: '230', reps: '1', rpe: '8' }], targetSets: '2', targetReps: '3/1', targetWeight: '225/230 kg', rpe: '8.5', note: '230 v ruce bez stresu. Postup: 225×3 (TOP) → 230×1 (Single)' },
      { id: 'pendlay-row', name: 'Pendlay row (z podlahy) — silná záda = silný tah', category: 'accessory', targetSets: '4', targetReps: '5', targetWeight: '97.5', note: 'Hlavní stavitel zad. Střídá síla/objem.' },
      { id: 'pullup-back', name: 'Weighted pull-up (nadhmat široko – ZÁDA)', category: 'accessory', targetSets: '3', targetReps: '5', targetWeight: '+5–10 kg', note: 'Pull-up #2 – záda. Každý tah.' },
      { id: 'bicep-curl-2', name: 'Bicepsový zdvih (kladívkový (hammer)) — 2. expozice', category: 'isolation', targetSets: '3', targetReps: '8–10', targetWeight: 'střední', note: 'Biceps podruhé v týdnu.' },
      { id: 'nordic-curls', name: 'Nordic curl (jen silový týden)', category: 'prevention', targetSets: '3', targetReps: '4–6', note: 'Prevence hamstringů.' },
      { id: 'ab-wheel-dl', name: 'Ab wheel / hanging leg raise', category: 'core', targetSets: '3', targetReps: '10–12', note: 'Břicho.' },
    ]),
    npSatHiit(),
    npFriRest(),
  ],
};

const np18: Week = {
  number: 18, label: 'W18 – Poslední těžký týden', dateFrom: '2026-12-28', dateTo: '2027-01-03',
  phase: 'Blok D — Prosinec', phaseKey: 'phase3',
  description: 'Bench 122,5×3, dřep druhý týden 185×3, tah už jen lehce (Silvestr). Doplňky zmenšené.',
  days: [
    npStrength(NP_DREP_PO, [
      { id: 'squat', name: 'Back Squat (Low Bar)', nameShort: 'Back Squat', category: 'main', setPlan: [{ label: 'TOP – 2. týden', weight: '185', reps: '3', rpe: '9' }, { label: 'Back-off', weight: '162.5', reps: '3', rpe: '7' }], targetSets: '2', targetReps: '3/3', targetWeight: '185/162.5 kg', rpe: '9', note: 'Druhý týden 185×3. Vyjde @≤9 → v testu 190. Postup: 185×3 (TOP – 2. týden) → 162.5×3 (Back-off)' },
      { id: 'pause-squat', name: 'Pauzový dřep (2 s) — variace', category: 'accessory', targetSets: '2', targetReps: '3', targetWeight: '145', note: 'Technika v díře.' },
      { id: 'ab-wheel', name: 'Ab wheel / hanging leg raise', category: 'core', targetSets: '3', targetReps: '10–12', note: 'Břicho.' },
    ]),
    npStrength(NP_BENCH_NE, [
      { id: 'bench', name: 'Bench Press (Comp.)', nameShort: 'Bench Press', category: 'main', setPlan: [{ label: 'TOP', weight: '122.5', reps: '3', rpe: '9' }, { label: 'TOP', weight: '122.5', reps: '3', rpe: '9' }, { label: 'Back-off', weight: '107.5', reps: '5', rpe: '7' }], targetSets: '3', targetReps: '3/3/5', targetWeight: '122.5/122.5/107.5 kg', rpe: '9', note: 'Poslední těžký bench před testem. Postup: 122.5×3 (TOP) → 122.5×3 (TOP) → 107.5×5 (Back-off)' },
      { id: 'pin-press', name: 'Pin press (z kolíků z prsu) — variace na start z prsu', category: 'accessory', targetSets: '2', targetReps: '4', targetWeight: '107.5', note: 'Start z prsu bez odrazu.' },
      { id: 'triceps-skull', name: 'Skull crusher / JM press', category: 'isolation', targetSets: '2', targetReps: '8–10', targetWeight: 'střední', note: 'Triceps na zamčení, místo dipů.' },
      { id: 'pullup', name: 'Weighted pull-up (podhmat úzko – BICEPS)', category: 'accessory', targetSets: '3', targetReps: '5', targetWeight: '+5–10 kg', note: 'Pull-up #1 – biceps. Každý bench den.' },
      { id: 'ab-wheel', name: 'Ab wheel / hanging leg raise', category: 'core', targetSets: '3', targetReps: '10–12', note: 'Břicho.' },
    ]),
    npWedHiit(),
    npTueRest(),
    npStrength(NP_TAH, [
      { id: 'deadlift', name: 'Deadlift (Konvenční)', nameShort: 'Deadlift', category: 'main', setPlan: [{ label: 'Lehce', weight: '210', reps: '1', rpe: '7' }, { label: 'Lehce', weight: '195', reps: '2', rpe: '7' }], targetSets: '2', targetReps: '1/2', targetWeight: '210/195 kg', rpe: '7', note: 'Tah už jen lehce. Postup: 210×1 (Lehce) → 195×2 (Lehce)' },
      { id: 'pendlay-row', name: 'Pendlay row (z podlahy) — silná záda = silný tah', category: 'accessory', targetSets: '2', targetReps: '5', targetWeight: '90', note: 'Hlavní stavitel zad. Střídá síla/objem.' },
      { id: 'pullup-back', name: 'Weighted pull-up (nadhmat široko – ZÁDA)', category: 'accessory', targetSets: '3', targetReps: '5', note: 'Pull-up #2 – záda. Každý tah.' },
      { id: 'ab-wheel-dl', name: 'Ab wheel / hanging leg raise', category: 'core', targetSets: '3', targetReps: '10–12', note: 'Břicho.' },
    ]),
    npSatHiit(),
    npFriRest(),
  ],
};

const np19: Week = {
  number: 19, label: 'W19 – Openery', dateFrom: '2027-01-04', dateTo: '2027-01-10',
  phase: 'Taper', phaseKey: 'phase4',
  description: 'Týden před testem. Jen openery a lehce, nic do únavy. Běh dál ve středu + bonus v sobotu (v COROSu). Půlmaraton přesunut na březen – So 20. 3. 2027.',
  days: [
    npStrength(['monday','Pondělí','Po','lower','NOHY – jen opener dřepu. Test dřepu příští pondělí 11. 1.'], [
      { id: 'squat', name: 'Back Squat (Low Bar)', nameShort: 'Back Squat', category: 'main', setPlan: [{ label: 'Opener', weight: '170', reps: '1', rpe: '7' }, { label: 'Opener', weight: '170', reps: '1', rpe: '7' }], targetSets: '2', targetReps: '1/1', targetWeight: '170/170 kg', rpe: '7', note: 'Jen pro pocit váhy na zádech. Postup: 170×1 (Opener) → 170×1 (Opener)' },
      { id: 'pause-squat', name: 'Pauzový dřep (2 s) — variace', category: 'accessory', targetSets: '2', targetReps: '3', targetWeight: '140', note: 'Technika v díře, lehce.' },
      { id: 'ab-wheel', name: 'Ab wheel / hanging leg raise', category: 'core', targetSets: '3', targetReps: '10–12', note: 'Břicho.' },
    ]),
    npWedHiit(),
    npTueRest(),
    npStrength(NP_TAH, [
      { id: 'deadlift', name: 'Deadlift (Konvenční)', nameShort: 'Deadlift', category: 'main', setPlan: [{ label: 'Opener', weight: '200', reps: '1', rpe: '6' }, { label: 'Lehce', weight: '180', reps: '2', rpe: '6' }], targetSets: '2', targetReps: '1/2', targetWeight: '200/180 kg', rpe: '6', note: 'Týden před testem – jen pro pocit. Postup: 200×1 (Opener) → 180×2 (Lehce)' },
      { id: 'pullup-back', name: 'Weighted pull-up (nadhmat široko – ZÁDA)', category: 'accessory', targetSets: '2', targetReps: '5', note: 'Pull-up #2 – záda.' },
      { id: 'ab-wheel-dl', name: 'Ab wheel / hanging leg raise', category: 'core', targetSets: '2', targetReps: '10–12', note: 'Břicho.' },
    ]),
    npSatHiit(),
    npFriRest(),
    npStrength(NP_BENCH_NE, [
      { id: 'bench', name: 'Bench Press (Comp.)', nameShort: 'Bench Press', category: 'main', setPlan: [{ label: 'Opener', weight: '112.5', reps: '1', rpe: '7' }, { label: 'Lehce', weight: '105', reps: '3', rpe: '6' }, { label: 'Lehce', weight: '105', reps: '3', rpe: '6' }], targetSets: '3', targetReps: '1/3/3', targetWeight: '112.5/105/105 kg', rpe: '7', note: 'Openery, nic těžkého. Test benche příští neděli 17. 1. Postup: 112.5×1 (Opener) → 105×3 (Lehce) → 105×3 (Lehce)' },
      { id: 'pullup', name: 'Weighted pull-up (podhmat úzko – BICEPS)', category: 'accessory', targetSets: '2', targetReps: '5', note: 'Pull-up #1 – biceps.' },
      { id: 'ab-wheel', name: 'Ab wheel / hanging leg raise', category: 'core', targetSets: '3', targetReps: '10–12', note: 'Břicho.' },
    ]),
  ],
};

const np20: Week = {
  number: 20, label: 'W20 – TEST MAXIM', dateFrom: '2027-01-11', dateTo: '2027-01-17',
  phase: 'TEST MAXIM', phaseKey: 'phase4',
  description: 'Test: Po 11. 1. dřep 190, Čt 14. 1. tah 230 (240), Ne 17. 1. bench 125×3 (vezmi boty). Tři pokusy, pauza 5–8 min. Pak konec silového bloku → hypertrofie + kickbox. Běh St + bonus So dál, půlmaraton So 20. 3. 2027.',
  days: [
    npStrength(NP_DREP_PO, [
      { id: 'squat', name: 'Back Squat (Low Bar)', nameShort: 'Back Squat', category: 'main', setPlan: [{ label: 'Rozjezd', weight: '150', reps: '1' }, { label: 'Rozjezd', weight: '170', reps: '1' }, { label: 'Opener', weight: '180', reps: '1' }, { label: 'CÍL', weight: '190', reps: '1' }], targetSets: '4', targetReps: '1/1/1/1', targetWeight: '150/170/180/190 kg', rpe: '', note: 'TEST 190 – jen když 185×3 vyšlo oba týdny. Postup: 150×1 (Rozjezd) → 170×1 (Rozjezd) → 180×1 (Opener) → 190×1 (CÍL)' },
    ]),
    npWedHiit(),
    npTueRest(),
    npStrength(NP_TAH, [
      { id: 'deadlift', name: 'Deadlift (Konvenční)', nameShort: 'Deadlift', category: 'main', setPlan: [{ label: 'Rozjezd', weight: '190', reps: '1' }, { label: 'Opener', weight: '215', reps: '1' }, { label: 'CÍL', weight: '230', reps: '1' }, { label: 'PR pokus', weight: '240', reps: '1' }], targetSets: '4', targetReps: '1/1/1/1', targetWeight: '190/215/230/240 kg', rpe: '', note: 'TEST. 240 jen když 230 šlo @≤8,5. Postup: 190×1 (Rozjezd) → 215×1 (Opener) → 230×1 (CÍL) → 240×1 (PR pokus)' },
    ]),
    npSatHiit(),
    npFriRest(),
    npStrength(['sunday','Neděle','Ne','upper','PŘIPOMÍNKA: VEZMI SI BOTY NA BENCH. BENCH – test maxim.'], [
      { id: 'bench', name: 'Bench Press (Comp.)', nameShort: 'Bench Press', category: 'main', setPlan: [{ label: 'Rozjezd', weight: '100', reps: '3' }, { label: 'Rozjezd', weight: '112.5', reps: '1' }, { label: 'Rozjezd', weight: '120', reps: '1' }, { label: 'CÍL', weight: '125', reps: '3' }], targetSets: '4', targetReps: '3/1/1/3', targetWeight: '100/112.5/120/125 kg', rpe: '', note: 'TEST 125×3. Postup: 100×3 (Rozjezd) → 112.5×1 (Rozjezd) → 120×1 (Rozjezd) → 125×3 (CÍL)' },
    ]),
  ],
};

// Pořadí dnů ve zdrojáku odpovídá tomu, jak se bloky cviků historicky psaly,
// ne kalendáři — po přesunu benche na neděli a tahu na čtvrtek by se týden
// zobrazoval rozházeně. Seřadí se tady, na jednom místě, ne ve 13 literálech.
const DEN_PORADI = ['monday','tuesday','wednesday','thursday','friday','saturday','sunday'];
const seradDny = (w: Week): Week => ({
  ...w,
  days: [...w.days].sort((a, b) => DEN_PORADI.indexOf(a.key) - DEN_PORADI.indexOf(b.key)),
});

export const PHASE3_WEEKS: Week[] = [np1, np2, np3, np4, np5, np6, np7, np8, np9, np10, np11, np12, np13, np14, np15, np16, np17, np18, np19, np20].map(seradDny);


// ============================================================
// NUTRITION DATA (Schumann & Rønnestad)
// ============================================================
// ============================================================
// VÝŽIVA — přepočteno na 99 kg (nahlášeno 31. 8. 2026)
// ============================================================
//
// ⚠️ Čísla jsou vázaná na TĚLESNOU HMOTNOST. Když se posune o víc než ~3 kg,
// přepočítej je, jinak přestanou sedět.
//
// Zdroje s ověřenými čísly (staženo 1. 9. 2026):
//  - Jäger et al. 2017, ISSN Position Stand: Protein and Exercise (PMC5477153)
//  - Aragon et al. 2017, ISSN Position Stand: Diets and Body Composition (PMC5470183)
//  - Naderi et al., Timing/Optimal Dose of Supplements in Sports Nutrition (PMC5545206)
//  - Schumann & Rønnestad, Concurrent Aerobic and Strength Training (knižní, str. dle plánu)
export const NUTRITION = {
  bodyWeightKg: 99,
  bodyWeightDate: '2026-08-31',

  /** Silový den (Po bench, Čt tah, Ne dřep) i den s během nebo HIIT. */
  trainingDay: {
    calories: 3500,
    protein: { g: 178, gPerKg: 1.8, source: 'Jäger 2017: 1,4–2,0 g/kg' },
    carbs: { g: 500, gPerKg: 5.1, source: 'Naderi: 3–12 g/kg dle intenzity' },
    fat: { g: 88, pct: 23, source: 'Dopočet; drženo nad 20 % kvůli hormonům' },
  },
  /** Volný den (Út, Pá). Bílkoviny zůstávají, dolů jdou sacharidy. */
  restDay: {
    calories: 2950,
    protein: { g: 178, gPerKg: 1.8, source: 'Bílkoviny se nesnižují nikdy' },
    carbs: { g: 350, gPerKg: 3.5, source: 'Sacharidová periodizace' },
    fat: { g: 90, pct: 27, source: 'Dopočet' },
  },

  meal: {
    perMeal: '40–45 g bílkovin, 4× denně (Jäger: 0,25 g/kg nebo 20–40 g na jídlo)',
    spacing: 'Po 3–4 hodinách (Jäger 2017)',
    leucine: '1–3 g leucinu na jídlo (práh 700–3000 mg)',
    preSleep: '30–40 g kaseinu před spaním (Jäger 2017)',
  },

  timing: {
    preworkout: '80–120 g sacharidů + 30 g bílkovin, 2–3 h před tréninkem',
    postStrength: '40 g bílkovin + 100–150 g sacharidů do 2 h po síle',
    postHiit: '60–90 g rychlých sacharidů OKAMŽITĚ po HIIT i po dlouhém běhu — omezí interferenci AMPK/mTOR (Schumann)',
    duringRun: 'Nad 75 min běhu: 30–60 g sacharidů za hodinu (Naderi: 30–60 g/h při 1–2 h)',
  },

  supplements: [
    { name: 'Kreatin monohydrát', dose: '5 g/den, kdykoli během dne', source: 'Schumann s.238' },
    { name: 'Omega-3 (EPA+DHA)', dose: '2–3 g denně', source: 'Schumann s.237' },
    { name: 'Vitamin D3', dose: '2000–4000 IU/den v zimě', source: 'Obecné doporučení' },
    { name: 'Kofein', dose: '3 mg/kg (≈ 300 mg) 45–60 min před dlouhým během', source: 'Naderi' },
  ],

  /** Kdyby chtěl zhubnout kvůli běhu — každý kilo dolů je ~2–3 s/km. */
  cut: {
    rate: '0,5–1,0 % hmotnosti týdně = 0,5–1,0 kg (Aragon 2017)',
    calories: 3000,
    protein: { g: 220, gPerKg: 2.2, source: 'Aragon 2017: 2,3–3,1 g/kg FFM v deficitu' },
    warning: 'V deficitu nečekej nová maxima. Nedělej to v T12–T13 (taper a test).',
  },
};


// ============================================================
// BĚŽECKÝ PROGRAM — Mílařský podzim (od 16. 9. 2026)
// ============================================================
//
// Zdroj: FB skupina „Dlouhá míle" (trenér Jan Pernica), sloupec MÍLAŘ.
// Plánek chodí v neděli jako obrázek tabulky se sloupci mílař / vytrvalec /
// maratonec. Týdny skupiny sedí 1:1 na týdny plánu (T1 = týden 34).
// T1–T3 jsou převzaté z tabulek 34–36. Tabulky pro T4+ ještě nevyšly —
// jednotky jsou z trenérova repertoáru týdnů 32–36 a počítají s tím, že
// mílaře po zářijové klubové míli „zazimuje".
//
// Zadání (16. 9. 2026): běhy NEPŘIDÁVAT. Běhá jednou týdně — ve středu
// ráno, večer jde na HIIT. Sobota je pevně HIIT; když lekce nevyjde,
// přepne si ji na běh. Druhý běh navíc nechce.
// Tím nahrazuje předchozí program (dlouhý běh 8 → 18 km směrem
// k půlmaratonu, střídavě místo St a So HIIT).
//
// Proč mílař, ne vytrvalec: nejmenší objem ze tří sloupců a intenzita
// v krátkých úsecích — nervová práce, málo svalového poškození. Vytrvalci
// v září stavěli na Běchovice = 5–6 běhů týdně.
//
// ⚠️ Středa je den PŘED mrtvým tahem a večer je HIIT. Ranní běh je proto
// vždycky zmenšená verze skupinové kvality (~60–70 % objemu), strop RPE 8,
// žádný sprint naplno. Ždímačka je večerní HIIT, ne ranní běh.
// ⚠️ Sobotní náhrada je VŽDYCKY volný běh v Z2 (nanejvýš rovinky nebo krátké
// kopce). Leží mezi čtvrtečním tahem a nedělním dřepem a lekci nahrazuje, nepřidává.
// ⚠️ „Osmička s finišem" je jeho přání: ~8 km souvisle a rychlý konec. Jde
// ve čtyřech krocích a ostrý finiš je až od v3, a to na deloadové středě —
// sprint na unavených nohách den před tahem je v jeho váze nejrychlejší
// cesta k natrženému zadnímu stehnu.
// ⚠️ Tempa jsou z JEHO běhů, ne z predikce Garminu (ta slibovala 5 km za
// 20:30): 6,58 km za 5:14/km při tepu 169, úseky 400 m za 3:26–3:44/km
// (5. 8.), lehké běhy 5:45–6:10/km při tepu 155–170 — to je spíš Z3.
// Kotva: 5 km ≈ 24–25 min.
// ⚠️ T12 taper a T13 test maxim: neběhá se (Viada, interference před maximem).

export interface RunSession {
  /** Krátký název jednotky. */
  type: string;
  /** Celkem včetně rozklusu a vyklusu, orientačně. */
  km: number;
  duration: string;
  /** Hlavní intenzita s tempem. */
  zone: string;
  /** Rozpis po krocích. */
  kroky: string[];
  /** Proč zrovna tohle a zrovna tenhle týden. */
  description: string;
  /** Co měli ten den mílaři ve skupině — zdroj jednotky. */
  skupina?: string;
}

export interface RunPlan {
  week: number;
  /** Ranní běh ve středu, PŘED večerní HIIT lekcí. Nic nenahrazuje. null = neběhá se. */
  streda: RunSession | null;
  /** Náhrada za sobotní HIIT, když lekce nevyjde. Není to běh navíc. */
  sobota: RunSession | null;
}

const ROZKLUS = 'Rozklus 10–12 min Z2 + 4 × 80 m rovinka';
const VYKLUS = 'Vyklus 10 min';
const TEMPO_Z2 = 'Z2 · 6:15–6:45/km · tep 135–150';

// ⚠️ Zkráceno 14. 10. 2026. Verze 1 a 2 měly 9 km / 55–60 min, jenže reálně
// běhá 6,3–8,2 km za 38–47 min — z osmičky 7. 10. odcvičil 39 % předpisu.
// Verze 3 a 4 proto míří na 7,3 km / 45–50 min: stejná stavba (Z2 → tempo →
// finiš), ale délka, kterou doopravdy doběhne. Objem tím neklesá, jen přestává
// být na papíře něco, co se nedá splnit.
const osmicka = (verze: 1 | 2 | 3 | 4, description: string): RunSession => {
  const kratka = verze >= 3;
  const finis = {
    1: ['6,5 km Z2 souvisle', '1 km stupňovaně až na @T10K (5:10–5:20/km)', '500 m @T5K (4:50–5:00/km) — svižně, ne naplno'],
    2: ['6 km Z2 souvisle', '1,6 km @T10K (5:10–5:20/km)', '400 m @T1500m (4:05–4:15/km)'],
    3: ['Rozklus 8 min Z1–Z2', '4 km Z2 souvisle', '1,2 km @T10K (5:10–5:20/km)', '300 m na 95 % + 100 m volně'],
    4: ['Rozklus 8 min Z1–Z2', '4 km Z2 souvisle', '1,2 km @T10K (5:10–5:20/km)', '400 m na 95 % — nejrychleji, co udržíš s čistou technikou'],
  }[verze];
  return {
    type: `Osmička s finišem v${verze}`,
    km: kratka ? 7.3 : 9,
    duration: kratka ? '45–50 min' : '55–60 min',
    zone: verze < 3 ? 'Z2 → @T10K → svižný finiš' : 'Z2 → @T10K → ostrý finiš',
    kroky: [...finis, kratka ? 'Vyklus 600 m' : 'Vyklus 800 m'],
    description,
    skupina: 'Souvislá náhrada tempových úseků ze sobot (týden 36: 6–7 × 1 km @půlmaraton, pauza 2 min).',
  };
};

const volny = (duration: string, km: number, navic?: string, skupina?: string, description?: string): RunSession => ({
  type: navic ? 'Volný běh + ' + (navic.includes('kopce') ? 'kopce' : 'rovinky') : 'Volný běh',
  km,
  duration,
  zone: TEMPO_Z2,
  kroky: [`${duration} volný běh Z2`, ...(navic ? [navic] : [])],
  description: description ?? 'Jen když nevyjde sobotní HIIT. Leží mezi čtvrtečním tahem a nedělním dřepem, proto vždycky Z2 — žádné tempo.',
  skupina,
});

export const RUNNING_PROGRAM: RunPlan[] = [
  { week: 1,
    streda: { type: 'Pyramidy 600–400–200', km: 6, duration: '45–50 min', zone: '@T5K a rychleji · 4:50/km a lépe',
      kroky: [ROZKLUS, '2 × (600 m – 400 m – 200 m) @T5K a rychleji', 'Pauza 2 min mezi úseky, 5 min mezi sériemi', VYKLUS],
      description: 'Skupina 3–4 série, ty 2: večer HIIT a zítra tah 202,5.',
      skupina: 'Týden 34 · ÚT 3–4 × (600-400-200), pauza 2 min, po sérii 5 min. Tempo 5K a lépe.' },
    sobota: volny('50–60 min', 8.5, undefined, 'Týden 34 · SO volný běh 50–70 min') },
  { week: 2,
    streda: { type: '800 + 200', km: 7, duration: '50–55 min', zone: '@T10K 5:10–5:20 · @T800m 3:40–3:50',
      kroky: [ROZKLUS, '4 × 800 m @T10K — pauza 2:30', '6 min klus', '3 × 200 m @T800m — pauza 2–3 min', VYKLUS],
      description: 'Skupina 6 × 800 + 4 × 200, ty zhruba dvě třetiny.',
      skupina: 'Týden 35 · ÚT 6 × 800 m @půlmaraton až 10K + 4 × 200 @T800m, pauzy 2:30, po sérii 6 min.' },
    sobota: volny('40–50 min', 7.5, '2 × 4 × 60 m do kopce, dolů chůze, po sérii 5 min', 'Týden 35 · PÁ volný běh 20 min + 2 × 4 × 60 m kopce') },
  { week: 3,
    streda: { type: '500 + 300', km: 6, duration: '45–50 min', zone: '@T5K 4:50–5:00 · @T1500m 4:05–4:15',
      kroky: [ROZKLUS, '3 × 500 m @T5K — pauza 1:30–1:45', '5 min klus', '3 × 300 m @T1500m — pauza 1:30', VYKLUS],
      description: 'Skupina 4 + 4, ty 3 + 3 — zítra tah 212,5 v silovém týdnu.',
      skupina: 'Týden 36 · ÚT 4 × 500 @T5K – 4 × 300 @T1500m, pauzy 1:30–1:45 mezi 500, pak 5 min, 1:30 mezi 300.' },
    sobota: volny('45–55 min', 8, '6 × 100 m rovinka, pauza 1 min chůze', 'Týden 36 · PÁ volný běh 15–20 min + 10–12 × 100 m rovinka') },
  { week: 4,
    streda: osmicka(1, 'Deload — zítřejší tah je lehký (165), takže první osmička jde na nejbezpečnější středu bloku. Finiš jen svižně.'),
    sobota: volny('50–60 min', 8.5, undefined, undefined, 'Deload. Když nevyjde HIIT, nejdelší volný běh bloku si můžeš dovolit — pořád Z2.') },
  { week: 5,
    streda: { type: '400 m úseky', km: 7, duration: '50 min', zone: '@T5K 4:50–5:00',
      kroky: [ROZKLUS, '2 × 4 × 400 m @T5K — pauza 60–75 s', '5 min klus mezi sériemi', VYKLUS],
      description: 'Začátek Bloku B. Skupina měla 2 × 6, ty 2 × 4.',
      skupina: 'Týden 33 · ÚT 2 × 6 × 400 m @T5K, pauza 60–75 s, po sérii 5 min.' },
    sobota: volny('45–55 min', 8, '6 × 100 m rovinka, pauza 1 min chůze') },
  { week: 6,
    streda: osmicka(2, 'Objemový týden na čince — běh v jednom kuse, bez tvrdých úseků, jen delší tempo a krátký finiš.'),
    sobota: volny('45–55 min', 8) },
  { week: 7,
    streda: { type: '500 + 100', km: 6, duration: '45 min', zone: '@T3K 4:30–4:40 · @T800m 3:40–3:50',
      kroky: [ROZKLUS, '4 × (500 m @T3K + 100 m @T800m)', 'Mezi 500 a 100 pauza 1 min, po sérii 3–4 min', VYKLUS],
      description: 'Nejtěžší týden Bloku B (zítra tah 215). Skupina 6 sérií, ty 4.',
      skupina: 'Týden 32 · ÚT 6 × (500 + 100), 500 @T3K a 100 @T800m, pauza 1 min, po sérii 3–4 min.' },
    sobota: volny('40–50 min', 7.5, '2 × 4 × 60 m do kopce, dolů chůze, po sérii 5 min') },
  { week: 8,
    streda: osmicka(3, 'Druhý deload = druhá bezpečná středa (zítra tah 177,5). První opravdu ostrý finiš — po sedmi týdnech rovinek.'),
    sobota: volny('50–60 min', 8.5, undefined, undefined, 'Deload. Když nevyjde HIIT, delší volný běh je v pořádku — pořád Z2.') },
  { week: 9,
    streda: { type: 'Udržovací 400', km: 5.5, duration: '40 min', zone: '@T5K 4:50–5:00',
      kroky: [ROZKLUS, '5 × 400 m @T5K — pauza 2 min', VYKLUS],
      description: 'Blok C. Od teď běh jen udržuje: tempa zůstávají, objem dolů. Zítra tah 215.' },
    sobota: volny('40–50 min', 7) },
  { week: 10,
    streda: osmicka(4, 'Poslední finiš bloku. Zítra je objemový tah (217,5), takže na 95 %, ne naplno. Od příštího týdne patří nohy čince.'),
    sobota: volny('40 min', 6.5) },
  { week: 11,
    streda: { type: 'Rozklus + rovinky', km: 5.5, duration: '35–40 min', zone: TEMPO_Z2,
      kroky: ['30 min volný běh Z2', '6 × 100 m rovinka svižně — pauza 1 min chůze'],
      description: 'Žádná kvalita. Zítra 222,5 — nejtěžší tah před testem.',
      skupina: 'Týden 36 · PÁ volný běh 15–20 min + 10–12 × 100 m rovinka, pauza 1 min.' },
    sobota: volny('30–40 min', 5.5, undefined, undefined, 'Nejtěžší týden na čince. Když nevyjde HIIT, klidně kratší — nebo vůbec.') },
  { week: 12, streda: null, sobota: null },
  { week: 13, streda: null, sobota: null },
];

/** Běžecký plán pro daný týden. */
export function runForWeek(week: number): RunPlan | null {
  return RUNNING_PROGRAM.find(r => r.week === week) ?? null;
}

/** Běh předepsaný na den s lekcí: středa = ranní běh, sobota = náhrada za HIIT. */
export function runSessionFor(week: number, dayKey: string): RunSession | null {
  const plan = runForWeek(week);
  if (!plan) return null;
  if (dayKey === 'wednesday') return plan.streda;
  if (dayKey === 'saturday') return plan.sobota;
  return null;
}

/** Středa s ranním během = dvě jednotky v jednom dni (běh + HIIT). */
export function jeDvojitaStreda(week: number, dayKey: string): boolean {
  return dayKey === 'wednesday' && !!runForWeek(week)?.streda;
}


// ============================================================
// DEFAULT RECORDS (historical data from CSV + app records)
// ============================================================
export const DEFAULT_RECORDS: RecordsMap = {
  'bench': [
    { id: nanoid(), date: '2026-02-01', sets: '4', weight: '95', reps: '8', note: 'Fáze 1 start' },
    { id: nanoid(), date: '2026-02-08', sets: '4', weight: '97.5', reps: '8', note: '' },
    { id: nanoid(), date: '2026-02-15', sets: '4', weight: '100', reps: '8', note: '' },
    { id: nanoid(), date: '2026-02-22', sets: '4', weight: '100', reps: '8', note: '' },
    { id: nanoid(), date: '2026-03-01', sets: '4', weight: '102.5', reps: '8', note: '' },
    { id: nanoid(), date: '2026-03-08', sets: '4', weight: '105', reps: '8', note: '' },
    { id: nanoid(), date: '2026-03-15', sets: '4', weight: '105', reps: '8', note: '' },
    { id: nanoid(), date: '2026-03-23', sets: '4', weight: '105', reps: '8', note: 'Poslední záznam Fáze 2' },
  ],
  'squat': [
    { id: nanoid(), date: '2026-02-01', sets: '4', weight: '140', reps: '5', note: 'Fáze 1 start' },
    { id: nanoid(), date: '2026-02-08', sets: '4', weight: '145', reps: '5', note: '' },
    { id: nanoid(), date: '2026-02-15', sets: '4', weight: '150', reps: '5', note: '' },
    { id: nanoid(), date: '2026-02-22', sets: '4', weight: '150', reps: '5', note: '' },
    { id: nanoid(), date: '2026-03-01', sets: '4', weight: '155', reps: '5', note: '' },
    { id: nanoid(), date: '2026-03-08', sets: '4', weight: '160', reps: '1', note: 'Nové max!' },
    { id: nanoid(), date: '2026-03-15', sets: '4', weight: '157.5', reps: '3', note: '' },
    { id: nanoid(), date: '2026-03-23', sets: '4', weight: '160', reps: '3', note: 'Poslední záznam Fáze 2' },
  ],
  'deadlift': [
    { id: nanoid(), date: '2026-02-01', sets: '3', weight: '185', reps: '5', note: 'Fáze 1 start' },
    { id: nanoid(), date: '2026-02-08', sets: '3', weight: '190', reps: '5', note: '' },
    { id: nanoid(), date: '2026-02-15', sets: '3', weight: '195', reps: '5', note: '' },
    { id: nanoid(), date: '2026-02-22', sets: '3', weight: '200', reps: '5', note: '' },
    { id: nanoid(), date: '2026-03-01', sets: '3', weight: '205', reps: '3', note: '' },
    { id: nanoid(), date: '2026-03-08', sets: '3', weight: '220', reps: '2', note: 'Nové max!' },
    { id: nanoid(), date: '2026-03-15', sets: '3', weight: '215', reps: '3', note: '' },
    { id: nanoid(), date: '2026-03-23', sets: '3', weight: '230', reps: '2', note: 'Poslední záznam Fáze 2' },
  ],
  'rdl': [
    { id: nanoid(), date: '2026-02-01', sets: '3', weight: '60', reps: '12', note: '' },
    { id: nanoid(), date: '2026-02-15', sets: '3', weight: '65', reps: '12', note: '' },
    { id: nanoid(), date: '2026-03-01', sets: '3', weight: '70', reps: '12', note: '' },
    { id: nanoid(), date: '2026-03-08', sets: '3', weight: '70', reps: '12', note: '' },
    { id: nanoid(), date: '2026-03-23', sets: '3', weight: '70', reps: '12', note: '' },
  ],
  'leg-press': [
    { id: nanoid(), date: '2026-02-01', sets: '3', weight: '180', reps: '12', note: '' },
    { id: nanoid(), date: '2026-02-15', sets: '3', weight: '200', reps: '12', note: '' },
    { id: nanoid(), date: '2026-03-01', sets: '3', weight: '210', reps: '12', note: '' },
    { id: nanoid(), date: '2026-03-08', sets: '3', weight: '220', reps: '12', note: '' },
    { id: nanoid(), date: '2026-03-23', sets: '3', weight: '220', reps: '12', note: '' },
  ],
  'pullup': [
    { id: nanoid(), date: '2026-02-01', sets: '3', weight: '0', reps: '8', note: 'BW' },
    { id: nanoid(), date: '2026-02-15', sets: '3', weight: '5', reps: '6', note: '+5 kg' },
    { id: nanoid(), date: '2026-03-01', sets: '3', weight: '5', reps: '8', note: '' },
    { id: nanoid(), date: '2026-03-15', sets: '3', weight: '10', reps: '6', note: '+10 kg' },
    { id: nanoid(), date: '2026-03-23', sets: '3', weight: '10', reps: '8', note: '' },
  ],
  'front-squat': [
    { id: nanoid(), date: '2026-02-01', sets: '3', weight: '90', reps: '8', note: '' },
    { id: nanoid(), date: '2026-02-15', sets: '3', weight: '95', reps: '8', note: '' },
    { id: nanoid(), date: '2026-02-22', sets: '3', weight: '100', reps: '8', note: '' },
    { id: nanoid(), date: '2026-03-01', sets: '3', weight: '105', reps: '8', note: '' },
    { id: nanoid(), date: '2026-03-08', sets: '3', weight: '105', reps: '8', note: '' },
    { id: nanoid(), date: '2026-03-23', sets: '3', weight: '105', reps: '8', note: '' },
  ],
  'pause-squat': [
    { id: nanoid(), date: '2026-02-15', sets: '3', weight: '100', reps: '5', note: '2s pauza' },
    { id: nanoid(), date: '2026-03-01', sets: '3', weight: '105', reps: '5', note: '' },
    { id: nanoid(), date: '2026-03-15', sets: '3', weight: '107.5', reps: '5', note: '' },
    { id: nanoid(), date: '2026-03-23', sets: '3', weight: '110', reps: '5', note: '' },
  ],
  'spoto': [
    { id: nanoid(), date: '2026-02-15', sets: '3', weight: '75', reps: '8', note: '2-3 cm nad hrudníkem' },
    { id: nanoid(), date: '2026-03-01', sets: '3', weight: '80', reps: '8', note: '' },
    { id: nanoid(), date: '2026-03-15', sets: '3', weight: '82.5', reps: '8', note: '' },
    { id: nanoid(), date: '2026-03-23', sets: '3', weight: '85', reps: '6', note: '' },
  ],
  'barbell-row': [
    { id: nanoid(), date: '2026-02-01', sets: '3', weight: '70', reps: '10', note: '' },
    { id: nanoid(), date: '2026-02-15', sets: '3', weight: '75', reps: '10', note: '' },
    { id: nanoid(), date: '2026-03-01', sets: '3', weight: '80', reps: '10', note: '' },
    { id: nanoid(), date: '2026-03-15', sets: '3', weight: '85', reps: '8', note: '' },
    { id: nanoid(), date: '2026-03-23', sets: '3', weight: '87.5', reps: '8', note: '' },
  ],
  'dips': [
    { id: nanoid(), date: '2026-02-01', sets: '3', weight: '0', reps: '10', note: 'BW' },
    { id: nanoid(), date: '2026-02-15', sets: '3', weight: '5', reps: '10', note: '+5 kg' },
    { id: nanoid(), date: '2026-03-01', sets: '3', weight: '10', reps: '8', note: '' },
    { id: nanoid(), date: '2026-03-15', sets: '3', weight: '10', reps: '10', note: '' },
    { id: nanoid(), date: '2026-03-23', sets: '3', weight: '15', reps: '8', note: '' },
  ],
  'bulgarian': [
    { id: nanoid(), date: '2026-02-08', sets: '3', weight: '30', reps: '10', note: '2×DB' },
    { id: nanoid(), date: '2026-02-22', sets: '3', weight: '35', reps: '10', note: '' },
    { id: nanoid(), date: '2026-03-08', sets: '3', weight: '40', reps: '10', note: '' },
    { id: nanoid(), date: '2026-03-23', sets: '3', weight: '40', reps: '10', note: '' },
  ],
  'larsen': [
    { id: nanoid(), date: '2026-02-08', sets: '3', weight: '70', reps: '10', note: 'Nohy nahoře' },
    { id: nanoid(), date: '2026-02-22', sets: '3', weight: '75', reps: '8', note: '' },
    { id: nanoid(), date: '2026-03-08', sets: '3', weight: '77.5', reps: '8', note: '' },
    { id: nanoid(), date: '2026-03-23', sets: '3', weight: '80', reps: '8', note: '' },
  ],
  'run-thu': [
    { id: nanoid(), date: '2026-02-11', sets: '1', weight: '0', reps: '20 min', note: 'Easy run Z2' },
    { id: nanoid(), date: '2026-02-18', sets: '1', weight: '0', reps: '25 min', note: 'Easy run Z2' },
    { id: nanoid(), date: '2026-02-25', sets: '1', weight: '0', reps: '25 min', note: 'Easy run Z2' },
    { id: nanoid(), date: '2026-03-11', sets: '1', weight: '0', reps: '30 min', note: 'Easy run Z2' },
    { id: nanoid(), date: '2026-03-25', sets: '1', weight: '0', reps: '30 min', note: 'Easy run Z2' },
  ],
  'ghd': [],
  'pallof': [],
  'face-pulls': [],
  'nordic-curls': [],
  'cop-adduction': [],
  'ab-wheel': [],
  'bicep-curl': [],
  'tempo-squat': [],
  'lat-pulldown': [],
  'walking-lunges': [],
  'long-pause-bench': [],
  'cable-row': [],
  'hiit-wed': [],
  'hiit-sat': [],
};

// ============================================================
// HELPERS
// ============================================================
export { nanoid };
export function nanoidFn() { return nanoid(); }
export function formatDate(iso: string): string {
  const d = new Date(iso + 'T12:00:00');
  return d.toLocaleDateString('cs-CZ', { day: 'numeric', month: 'numeric' });
}
export function formatDateFull(iso: string): string {
  const d = new Date(iso + 'T12:00:00');
  return d.toLocaleDateString('cs-CZ', { day: 'numeric', month: 'long', year: 'numeric' });
}
export function getTodayISO(): string {
  return new Date().toISOString().split('T')[0];
}
export function getTodayDayKey(): string {
  const days = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];
  return days[new Date().getDay()];
}
export function getCurrentWeek(): number {
  const start = new Date(PLAN_START_DATE + 'T00:00:00');
  const now = new Date();
  const diff = Math.floor((now.getTime() - start.getTime()) / (7 * 24 * 60 * 60 * 1000));
  return Math.max(1, Math.min(PHASE3_WEEKS.length, diff + 1));
}
// Vrací CSS barvu, ne Tailwind třídu. Výsledek se používá přímo ve style={{}},
// takže 'text-yellow-400' se tiše zahodilo a proužky kategorií byly neviditelné.
export function getCategoryColor(category: ExerciseCategory): string {
  switch (category) {
    case 'main': return 'var(--gd-accent)';
    case 'accessory': return 'var(--gd-text-2)';
    case 'isolation': return 'var(--gd-text-3)';
    case 'prevention': return 'var(--gd-fern)';
    case 'core': return 'var(--gd-text-3)';
    case 'run': return 'var(--gd-fern)';
    case 'superset': return 'var(--gd-text-2)';
    default: return 'var(--gd-text-4)';
  }
}
export function getCategoryLabel(category: ExerciseCategory): string {
  switch (category) {
    case 'main': return 'Hlavní';
    case 'accessory': return 'Doplňkový';
    case 'isolation': return 'Izolace';
    case 'prevention': return 'Prevence';
    case 'core': return 'Core';
    case 'run': return 'Kardio';
    case 'superset': return 'Superset';
    default: return category;
  }
}
export function estimate1RM(weight: number, reps: number): number {
  if (reps === 1) return weight;
  return Math.round(weight * (1 + reps / 30));
}

// ============================================================
// WARM-UP SERIES BY WEEK (Zatsiorsky protocol, s. 94)
// Přesně rozpočítáno z dokumentu v4 pro každý týden a každý hlavní lift
// Struktura: tyč (20 kg)×8 → ~40% → ~60% → ~75% → pracovní váha
// DO DENÍKU SE ZAPISUJÍ JEN PRACOVNÍ SÉRIE
// ============================================================
export const WARMUP_SERIES_BY_WEEK: Record<number, WarmupSeries> = {
  1: { squat: [ { weight: 20, reps: 8, note: 'Tyč' }, { weight: 65, reps: 5, note: '~40%' }, { weight: 97.5, reps: 3, note: '~60%' }, { weight: 122.5, reps: 2, note: '~75%' } ], bench: [ { weight: 20, reps: 8, note: 'Tyč' }, { weight: 45, reps: 5, note: '~40%' }, { weight: 67.5, reps: 3, note: '~60%' }, { weight: 85, reps: 2, note: '~75%' } ], deadlift: [ { weight: 20, reps: 8, note: 'Tyč' }, { weight: 80, reps: 5, note: '~40%' }, { weight: 122.5, reps: 3, note: '~60%' }, { weight: 152.5, reps: 2, note: '~75%' } ] },
  2: { squat: [ { weight: 20, reps: 8, note: 'Tyč' }, { weight: 67.5, reps: 5, note: '~40%' }, { weight: 100, reps: 3, note: '~60%' }, { weight: 125, reps: 2, note: '~75%' } ], bench: [ { weight: 20, reps: 8, note: 'Tyč' }, { weight: 45, reps: 5, note: '~40%' }, { weight: 70, reps: 3, note: '~60%' }, { weight: 85, reps: 2, note: '~75%' } ], deadlift: [ { weight: 20, reps: 8, note: 'Tyč' }, { weight: 82.5, reps: 5, note: '~40%' }, { weight: 125, reps: 3, note: '~60%' }, { weight: 155, reps: 2, note: '~75%' } ] },
  3: { squat: [ { weight: 20, reps: 8, note: 'Tyč' }, { weight: 67.5, reps: 5, note: '~40%' }, { weight: 102.5, reps: 3, note: '~60%' }, { weight: 127.5, reps: 2, note: '~75%' } ], bench: [ { weight: 20, reps: 8, note: 'Tyč' }, { weight: 47.5, reps: 5, note: '~40%' }, { weight: 70, reps: 3, note: '~60%' }, { weight: 87.5, reps: 2, note: '~75%' } ], deadlift: [ { weight: 20, reps: 8, note: 'Tyč' }, { weight: 85, reps: 5, note: '~40%' }, { weight: 127.5, reps: 3, note: '~60%' }, { weight: 160, reps: 2, note: '~75%' } ] },
  4: { squat: [ { weight: 20, reps: 8, note: 'Tyč' }, { weight: 52.5, reps: 5, note: '~40%' }, { weight: 80, reps: 3, note: '~60%' }, { weight: 100, reps: 2, note: '~75%' } ], bench: [ { weight: 20, reps: 8, note: 'Tyč' }, { weight: 37.5, reps: 5, note: '~40%' }, { weight: 55, reps: 3, note: '~60%' }, { weight: 70, reps: 2, note: '~75%' } ], deadlift: [ { weight: 20, reps: 8, note: 'Tyč' }, { weight: 65, reps: 5, note: '~40%' }, { weight: 100, reps: 3, note: '~60%' }, { weight: 125, reps: 2, note: '~75%' } ] },
  5: { squat: [ { weight: 20, reps: 8, note: 'Tyč' }, { weight: 65, reps: 5, note: '~40%' }, { weight: 100, reps: 3, note: '~60%' }, { weight: 125, reps: 2, note: '~75%' } ], bench: [ { weight: 20, reps: 8, note: 'Tyč' }, { weight: 45, reps: 5, note: '~40%' }, { weight: 67.5, reps: 3, note: '~60%' }, { weight: 85, reps: 2, note: '~75%' } ], deadlift: [ { weight: 20, reps: 8, note: 'Tyč' }, { weight: 82.5, reps: 5, note: '~40%' }, { weight: 122.5, reps: 3, note: '~60%' }, { weight: 155, reps: 2, note: '~75%' } ] },
  6: { squat: [ { weight: 20, reps: 8, note: 'Tyč' }, { weight: 67.5, reps: 5, note: '~40%' }, { weight: 100, reps: 3, note: '~60%' }, { weight: 125, reps: 2, note: '~75%' } ], bench: [ { weight: 20, reps: 8, note: 'Tyč' }, { weight: 45, reps: 5, note: '~40%' }, { weight: 70, reps: 3, note: '~60%' }, { weight: 85, reps: 2, note: '~75%' } ], deadlift: [ { weight: 20, reps: 8, note: 'Tyč' }, { weight: 85, reps: 5, note: '~40%' }, { weight: 125, reps: 3, note: '~60%' }, { weight: 157.5, reps: 2, note: '~75%' } ] },
  7: { squat: [ { weight: 20, reps: 8, note: 'Tyč' }, { weight: 70, reps: 5, note: '~40%' }, { weight: 102.5, reps: 3, note: '~60%' }, { weight: 130, reps: 2, note: '~75%' } ], bench: [ { weight: 20, reps: 8, note: 'Tyč' }, { weight: 47.5, reps: 5, note: '~40%' }, { weight: 70, reps: 3, note: '~60%' }, { weight: 87.5, reps: 2, note: '~75%' } ], deadlift: [ { weight: 20, reps: 8, note: 'Tyč' }, { weight: 85, reps: 5, note: '~40%' }, { weight: 130, reps: 3, note: '~60%' }, { weight: 160, reps: 2, note: '~75%' } ] },
  8: { squat: [ { weight: 20, reps: 8, note: 'Tyč' }, { weight: 57.5, reps: 5, note: '~40%' }, { weight: 85, reps: 3, note: '~60%' }, { weight: 107.5, reps: 2, note: '~75%' } ], bench: [ { weight: 20, reps: 8, note: 'Tyč' }, { weight: 40, reps: 5, note: '~40%' }, { weight: 57.5, reps: 3, note: '~60%' }, { weight: 72.5, reps: 2, note: '~75%' } ], deadlift: [ { weight: 20, reps: 8, note: 'Tyč' }, { weight: 70, reps: 5, note: '~40%' }, { weight: 107.5, reps: 3, note: '~60%' }, { weight: 132.5, reps: 2, note: '~75%' } ] },
  9: { squat: [ { weight: 20, reps: 8, note: 'Tyč' }, { weight: 70, reps: 5, note: '~40%' }, { weight: 102.5, reps: 3, note: '~60%' }, { weight: 130, reps: 2, note: '~75%' } ], bench: [ { weight: 20, reps: 8, note: 'Tyč' }, { weight: 47.5, reps: 5, note: '~40%' }, { weight: 70, reps: 3, note: '~60%' }, { weight: 87.5, reps: 2, note: '~75%' } ], deadlift: [ { weight: 20, reps: 8, note: 'Tyč' }, { weight: 85, reps: 5, note: '~40%' }, { weight: 130, reps: 3, note: '~60%' }, { weight: 160, reps: 2, note: '~75%' } ] },
  10: { squat: [ { weight: 20, reps: 8, note: 'Tyč' }, { weight: 70, reps: 5, note: '~40%' }, { weight: 105, reps: 3, note: '~60%' }, { weight: 130, reps: 2, note: '~75%' } ], bench: [ { weight: 20, reps: 8, note: 'Tyč' }, { weight: 47.5, reps: 5, note: '~40%' }, { weight: 72.5, reps: 3, note: '~60%' }, { weight: 90, reps: 2, note: '~75%' } ], deadlift: [ { weight: 20, reps: 8, note: 'Tyč' }, { weight: 87.5, reps: 5, note: '~40%' }, { weight: 130, reps: 3, note: '~60%' }, { weight: 162.5, reps: 2, note: '~75%' } ] },
  11: { squat: [ { weight: 20, reps: 8, note: 'Tyč' }, { weight: 72.5, reps: 5, note: '~40%' }, { weight: 107.5, reps: 3, note: '~60%' }, { weight: 135, reps: 2, note: '~75%' } ], bench: [ { weight: 20, reps: 8, note: 'Tyč' }, { weight: 50, reps: 5, note: '~40%' }, { weight: 72.5, reps: 3, note: '~60%' }, { weight: 92.5, reps: 2, note: '~75%' } ], deadlift: [ { weight: 20, reps: 8, note: 'Tyč' }, { weight: 90, reps: 5, note: '~40%' }, { weight: 132.5, reps: 3, note: '~60%' }, { weight: 167.5, reps: 2, note: '~75%' } ] },
  12: { squat: [ { weight: 20, reps: 8, note: 'Tyč' }, { weight: 67.5, reps: 5, note: '~40%' }, { weight: 100, reps: 3, note: '~60%' }, { weight: 125, reps: 2, note: '~75%' } ], bench: [ { weight: 20, reps: 8, note: 'Tyč' }, { weight: 45, reps: 5, note: '~40%' }, { weight: 70, reps: 3, note: '~60%' }, { weight: 85, reps: 2, note: '~75%' } ], deadlift: [ { weight: 20, reps: 8, note: 'Tyč' }, { weight: 82.5, reps: 5, note: '~40%' }, { weight: 125, reps: 3, note: '~60%' }, { weight: 155, reps: 2, note: '~75%' } ] },
  13: { squat: [ { weight: 20, reps: 8, note: 'Tyč' }, { weight: 67.5, reps: 5, note: '~40%' }, { weight: 100, reps: 3, note: '~60%' }, { weight: 125, reps: 2, note: '~75%' } ], bench: [ { weight: 20, reps: 8, note: 'Tyč' }, { weight: 47.5, reps: 5, note: '~40%' }, { weight: 72.5, reps: 3, note: '~60%' }, { weight: 90, reps: 2, note: '~75%' } ], deadlift: [ { weight: 20, reps: 8, note: 'Tyč' }, { weight: 85, reps: 5, note: '~40%' }, { weight: 125, reps: 3, note: '~60%' }, { weight: 157.5, reps: 2, note: '~75%' } ] },
  14: { squat: [ { weight: 20, reps: 8, note: 'Tyč' }, { weight: 55, reps: 5, note: '~40%' }, { weight: 85, reps: 3, note: '~60%' }, { weight: 105, reps: 2, note: '~75%' } ], bench: [ { weight: 20, reps: 8, note: 'Tyč' }, { weight: 45, reps: 5, note: '~40%' }, { weight: 70, reps: 3, note: '~60%' }, { weight: 87.5, reps: 2, note: '~75%' } ], deadlift: [ { weight: 20, reps: 8, note: 'Tyč' }, { weight: 85, reps: 5, note: '~40%' }, { weight: 130, reps: 3, note: '~60%' }, { weight: 160, reps: 2, note: '~75%' } ] },
  15: { squat: [ { weight: 20, reps: 8, note: 'Tyč' }, { weight: 70, reps: 5, note: '~40%' }, { weight: 102.5, reps: 3, note: '~60%' }, { weight: 130, reps: 2, note: '~75%' } ], bench: [ { weight: 20, reps: 8, note: 'Tyč' }, { weight: 45, reps: 5, note: '~40%' }, { weight: 70, reps: 3, note: '~60%' }, { weight: 85, reps: 2, note: '~75%' } ], deadlift: [ { weight: 20, reps: 8, note: 'Tyč' }, { weight: 85, reps: 5, note: '~40%' }, { weight: 130, reps: 3, note: '~60%' }, { weight: 160, reps: 2, note: '~75%' } ] },
  16: { squat: [ { weight: 20, reps: 8, note: 'Tyč' }, { weight: 70, reps: 5, note: '~40%' }, { weight: 107.5, reps: 3, note: '~60%' }, { weight: 132.5, reps: 2, note: '~75%' } ], bench: [ { weight: 20, reps: 8, note: 'Tyč' }, { weight: 47.5, reps: 5, note: '~40%' }, { weight: 70, reps: 3, note: '~60%' }, { weight: 87.5, reps: 2, note: '~75%' } ], deadlift: [ { weight: 20, reps: 8, note: 'Tyč' }, { weight: 87.5, reps: 5, note: '~40%' }, { weight: 132.5, reps: 3, note: '~60%' }, { weight: 165, reps: 2, note: '~75%' } ] },
  17: { squat: [ { weight: 20, reps: 8, note: 'Tyč' }, { weight: 75, reps: 5, note: '~40%' }, { weight: 110, reps: 3, note: '~60%' }, { weight: 140, reps: 2, note: '~75%' } ], bench: [ { weight: 20, reps: 8, note: 'Tyč' }, { weight: 47.5, reps: 5, note: '~40%' }, { weight: 72.5, reps: 3, note: '~60%' }, { weight: 90, reps: 2, note: '~75%' } ], deadlift: [ { weight: 20, reps: 8, note: 'Tyč' }, { weight: 90, reps: 5, note: '~40%' }, { weight: 135, reps: 3, note: '~60%' }, { weight: 170, reps: 2, note: '~75%' } ] },
  18: { squat: [ { weight: 20, reps: 8, note: 'Tyč' }, { weight: 75, reps: 5, note: '~40%' }, { weight: 110, reps: 3, note: '~60%' }, { weight: 140, reps: 2, note: '~75%' } ], bench: [ { weight: 20, reps: 8, note: 'Tyč' }, { weight: 50, reps: 5, note: '~40%' }, { weight: 72.5, reps: 3, note: '~60%' }, { weight: 92.5, reps: 2, note: '~75%' } ], deadlift: [ { weight: 20, reps: 8, note: 'Tyč' }, { weight: 85, reps: 5, note: '~40%' }, { weight: 125, reps: 3, note: '~60%' }, { weight: 157.5, reps: 2, note: '~75%' } ] },
  19: { squat: [ { weight: 20, reps: 8, note: 'Tyč' }, { weight: 67.5, reps: 5, note: '~40%' }, { weight: 102.5, reps: 3, note: '~60%' }, { weight: 127.5, reps: 2, note: '~75%' } ], bench: [ { weight: 20, reps: 8, note: 'Tyč' }, { weight: 45, reps: 5, note: '~40%' }, { weight: 67.5, reps: 3, note: '~60%' }, { weight: 85, reps: 2, note: '~75%' } ], deadlift: [ { weight: 20, reps: 8, note: 'Tyč' }, { weight: 80, reps: 5, note: '~40%' }, { weight: 120, reps: 3, note: '~60%' }, { weight: 150, reps: 2, note: '~75%' } ] },
  20: { squat: [ { weight: 20, reps: 8, note: 'Tyč' }, { weight: 75, reps: 5, note: '~40%' }, { weight: 115, reps: 3, note: '~60%' }, { weight: 142.5, reps: 2, note: '~75%' } ], bench: [ { weight: 20, reps: 8, note: 'Tyč' }, { weight: 50, reps: 5, note: '~40%' }, { weight: 75, reps: 3, note: '~60%' }, { weight: 95, reps: 2, note: '~75%' } ], deadlift: [ { weight: 20, reps: 8, note: 'Tyč' }, { weight: 92.5, reps: 5, note: '~40%' }, { weight: 137.5, reps: 3, note: '~60%' }, { weight: 172.5, reps: 2, note: '~75%' } ] },
};

// ============================================================
// PŘEDVYPLNĚNÝ DENÍK – všechny plánované série (20 týdnů; T13–T20 generátorem níž)
// planned: true = jen návrh z plánu. Uprav váhu/opakování a záznam se stane skutečným.
// ============================================================
export const PLANNED_RECORDS: RecordsMap = {
  'ab-wheel': [
    { id: 'plan-w1-ne-ab-wheel', date: '2026-09-06', sets: '3', weight: '0', reps: '10–12', note: 'PLÁN · T1 · 3 × 10–12 · vlastní', planned: true },
    { id: 'plan-w1-po-ab-wheel', date: '2026-08-31', sets: '3', weight: '0', reps: '10–12', note: 'PLÁN · T1 · 3 × 10–12 · vlastní', planned: true },
    { id: 'plan-w2-ne-ab-wheel', date: '2026-09-13', sets: '3', weight: '0', reps: '10–12', note: 'PLÁN · T2 · 3 × 10–12 · vlastní', planned: true },
    { id: 'plan-w2-po-ab-wheel', date: '2026-09-07', sets: '3', weight: '0', reps: '10–12', note: 'PLÁN · T2 · 3 × 10–12 · vlastní', planned: true },
    { id: 'plan-w3-ne-ab-wheel', date: '2026-09-20', sets: '3', weight: '0', reps: '10–12', note: 'PLÁN · T3 · 3 × 10–12 · vlastní', planned: true },
    { id: 'plan-w3-po-ab-wheel', date: '2026-09-14', sets: '3', weight: '0', reps: '10–12', note: 'PLÁN · T3 · 3 × 10–12 · vlastní', planned: true },
    { id: 'plan-w4-ne-ab-wheel', date: '2026-09-27', sets: '2', weight: '0', reps: '10', note: 'PLÁN · T4 · 2 × 10 · vlastní', planned: true },
    { id: 'plan-w4-po-ab-wheel', date: '2026-09-21', sets: '2', weight: '0', reps: '10', note: 'PLÁN · T4 · 2 × 10 · vlastní', planned: true },
    { id: 'plan-w5-ne-ab-wheel', date: '2026-10-04', sets: '3', weight: '0', reps: '10–12', note: 'PLÁN · T5 · 3 × 10–12 · vlastní', planned: true },
    { id: 'plan-w5-po-ab-wheel', date: '2026-09-28', sets: '3', weight: '0', reps: '10–12', note: 'PLÁN · T5 · 3 × 10–12 · vlastní', planned: true },
    { id: 'plan-w6-ne-ab-wheel', date: '2026-10-11', sets: '3', weight: '0', reps: '10–12', note: 'PLÁN · T6 · 3 × 10–12 · vlastní', planned: true },
    { id: 'plan-w6-po-ab-wheel', date: '2026-10-05', sets: '3', weight: '0', reps: '10–12', note: 'PLÁN · T6 · 3 × 10–12 · vlastní', planned: true },
    { id: 'plan-w7-ne-ab-wheel', date: '2026-10-18', sets: '3', weight: '0', reps: '10–12', note: 'PLÁN · T7 · 3 × 10–12 · vlastní', planned: true },
    { id: 'plan-w7-po-ab-wheel', date: '2026-10-12', sets: '3', weight: '0', reps: '10–12', note: 'PLÁN · T7 · 3 × 10–12 · vlastní', planned: true },
    { id: 'plan-w8-ne-ab-wheel', date: '2026-10-25', sets: '2', weight: '0', reps: '10', note: 'PLÁN · T8 · 2 × 10 · vlastní', planned: true },
    { id: 'plan-w8-po-ab-wheel', date: '2026-10-19', sets: '2', weight: '0', reps: '10', note: 'PLÁN · T8 · 2 × 10 · vlastní', planned: true },
    { id: 'plan-w9-ne-ab-wheel', date: '2026-11-01', sets: '3', weight: '0', reps: '10–12', note: 'PLÁN · T9 · 3 × 10–12 · vlastní', planned: true },
    { id: 'plan-w9-po-ab-wheel', date: '2026-10-26', sets: '3', weight: '0', reps: '10–12', note: 'PLÁN · T9 · 3 × 10–12 · vlastní', planned: true },
    { id: 'plan-w10-ne-ab-wheel', date: '2026-11-08', sets: '3', weight: '0', reps: '10–12', note: 'PLÁN · T10 · 3 × 10–12 · vlastní', planned: true },
    { id: 'plan-w10-po-ab-wheel', date: '2026-11-02', sets: '3', weight: '0', reps: '10–12', note: 'PLÁN · T10 · 3 × 10–12 · vlastní', planned: true },
    { id: 'plan-w11-ne-ab-wheel', date: '2026-11-15', sets: '3', weight: '0', reps: '10–12', note: 'PLÁN · T11 · 3 × 10–12 · vlastní', planned: true },
    { id: 'plan-w11-po-ab-wheel', date: '2026-11-09', sets: '3', weight: '0', reps: '10–12', note: 'PLÁN · T11 · 3 × 10–12 · vlastní', planned: true },
    { id: 'plan-w12-ne-ab-wheel', date: '2026-11-22', sets: '3', weight: '0', reps: '10–12', note: 'PLÁN · T12 · 3 × 10–12 · vlastní', planned: true },
    { id: 'plan-w12-po-ab-wheel', date: '2026-11-16', sets: '3', weight: '0', reps: '10–12', note: 'PLÁN · T12 · 3 × 10–12 · vlastní', planned: true },
  ],
  'ab-wheel-dl': [
    { id: 'plan-w1-ct-ab-wheel-dl', date: '2026-09-03', sets: '3', weight: '0', reps: '10–12', note: 'PLÁN · T1 · 3 × 10–12 · vlastní', planned: true },
    { id: 'plan-w2-ct-ab-wheel-dl', date: '2026-09-10', sets: '3', weight: '0', reps: '10–12', note: 'PLÁN · T2 · 3 × 10–12 · vlastní', planned: true },
    { id: 'plan-w3-ct-ab-wheel-dl', date: '2026-09-17', sets: '3', weight: '0', reps: '10–12', note: 'PLÁN · T3 · 3 × 10–12 · vlastní', planned: true },
    { id: 'plan-w4-ct-ab-wheel-dl', date: '2026-09-24', sets: '2', weight: '0', reps: '10', note: 'PLÁN · T4 · 2 × 10 · vlastní', planned: true },
    { id: 'plan-w5-ct-ab-wheel-dl', date: '2026-10-01', sets: '3', weight: '0', reps: '10–12', note: 'PLÁN · T5 · 3 × 10–12 · vlastní', planned: true },
    { id: 'plan-w6-ct-ab-wheel-dl', date: '2026-10-08', sets: '3', weight: '0', reps: '10–12', note: 'PLÁN · T6 · 3 × 10–12 · vlastní', planned: true },
    { id: 'plan-w7-ct-ab-wheel-dl', date: '2026-10-15', sets: '3', weight: '0', reps: '10–12', note: 'PLÁN · T7 · 3 × 10–12 · vlastní', planned: true },
    { id: 'plan-w8-ct-ab-wheel-dl', date: '2026-10-22', sets: '2', weight: '0', reps: '10', note: 'PLÁN · T8 · 2 × 10 · vlastní', planned: true },
    { id: 'plan-w9-ct-ab-wheel-dl', date: '2026-10-29', sets: '3', weight: '0', reps: '10–12', note: 'PLÁN · T9 · 3 × 10–12 · vlastní', planned: true },
    { id: 'plan-w10-ct-ab-wheel-dl', date: '2026-11-05', sets: '3', weight: '0', reps: '10–12', note: 'PLÁN · T10 · 3 × 10–12 · vlastní', planned: true },
    { id: 'plan-w11-ct-ab-wheel-dl', date: '2026-11-12', sets: '3', weight: '0', reps: '10–12', note: 'PLÁN · T11 · 3 × 10–12 · vlastní', planned: true },
    { id: 'plan-w12-ct-ab-wheel-dl', date: '2026-11-19', sets: '3', weight: '0', reps: '10–12', note: 'PLÁN · T12 · 3 × 10–12 · vlastní', planned: true },
  ],
  'db-row': [
    { id: 'plan-w1-ct-db-row', date: '2026-09-03', sets: '3', weight: '40', reps: '8–10', note: 'PLÁN · T1 · 3 × 8–10', planned: true },
    { id: 'plan-w2-ct-db-row', date: '2026-09-10', sets: '3', weight: '40', reps: '8–10', note: 'PLÁN · T2 · 3 × 8–10', planned: true },
    { id: 'plan-w3-ct-db-row', date: '2026-09-17', sets: '4', weight: '47.5', reps: '5', note: 'PLÁN · T3 · 4 × 5', planned: true },
    { id: 'plan-w4-ct-db-row', date: '2026-09-24', sets: '2', weight: '35', reps: '8', note: 'PLÁN · T4 · 2 × 8', planned: true },
  ],
  'bench': [
    { id: 'plan-w1-po-bench-0', date: '2026-08-31', sets: '1', weight: '100', reps: '8', note: 'PLÁN · T1 · Objemová · RPE 7-8', planned: true },
    { id: 'plan-w1-po-bench-1', date: '2026-08-31', sets: '1', weight: '112.5', reps: '3', note: 'PLÁN · T1 · OVERLOAD · RPE 8', planned: true },
    { id: 'plan-w1-po-bench-2', date: '2026-08-31', sets: '1', weight: '105', reps: '6', note: 'PLÁN · T1 · Back-off · RPE 7-8', planned: true },
    { id: 'plan-w1-po-bench-3', date: '2026-08-31', sets: '1', weight: '105', reps: '6', note: 'PLÁN · T1 · Back-off · RPE 7-8', planned: true },
    { id: 'plan-w2-po-bench-0', date: '2026-09-07', sets: '1', weight: '102.5', reps: '8', note: 'PLÁN · T2 · Objemová · RPE 8', planned: true },
    { id: 'plan-w2-po-bench-1', date: '2026-09-07', sets: '1', weight: '115', reps: '2', note: 'PLÁN · T2 · OVERLOAD · RPE 8', planned: true },
    { id: 'plan-w2-po-bench-2', date: '2026-09-07', sets: '1', weight: '107.5', reps: '6', note: 'PLÁN · T2 · Back-off · RPE 8', planned: true },
    { id: 'plan-w2-po-bench-3', date: '2026-09-07', sets: '1', weight: '107.5', reps: '5', note: 'PLÁN · T2 · Back-off · RPE 8', planned: true },
    { id: 'plan-w3-po-bench-0', date: '2026-09-14', sets: '1', weight: '105', reps: '6', note: 'PLÁN · T3 · Objemová · RPE 8', planned: true },
    { id: 'plan-w3-po-bench-1', date: '2026-09-14', sets: '1', weight: '117.5', reps: '2', note: 'PLÁN · T3 · OVERLOAD · RPE 8-9', planned: true },
    { id: 'plan-w3-po-bench-2', date: '2026-09-14', sets: '1', weight: '110', reps: '6', note: 'PLÁN · T3 · Back-off · RPE 8', planned: true },
    { id: 'plan-w3-po-bench-3', date: '2026-09-14', sets: '1', weight: '110', reps: '5', note: 'PLÁN · T3 · Back-off · RPE 8', planned: true },
    { id: 'plan-w4-po-bench-0', date: '2026-09-21', sets: '1', weight: '90', reps: '5', note: 'PLÁN · T4 · Deload · RPE 6', planned: true },
    { id: 'plan-w4-po-bench-1', date: '2026-09-21', sets: '1', weight: '90', reps: '5', note: 'PLÁN · T4 · Deload · RPE 6', planned: true },
    { id: 'plan-w4-po-bench-2', date: '2026-09-21', sets: '1', weight: '92.5', reps: '5', note: 'PLÁN · T4 · Deload · RPE 6-7', planned: true },
    { id: 'plan-w5-po-bench-0', date: '2026-09-28', sets: '1', weight: '107.5', reps: '5', note: 'PLÁN · T5 · TOP · RPE 8', planned: true },
    { id: 'plan-w5-po-bench-1', date: '2026-09-28', sets: '1', weight: '112.5', reps: '3', note: 'PLÁN · T5 · OVERLOAD · RPE 8-9', planned: true },
    { id: 'plan-w5-po-bench-2', date: '2026-09-28', sets: '1', weight: '105', reps: '5', note: 'PLÁN · T5 · Back-off · RPE 8', planned: true },
    { id: 'plan-w5-po-bench-3', date: '2026-09-28', sets: '1', weight: '105', reps: '5', note: 'PLÁN · T5 · Back-off · RPE 8', planned: true },
    { id: 'plan-w6-po-bench-0', date: '2026-10-05', sets: '1', weight: '110', reps: '4', note: 'PLÁN · T6 · TOP · RPE 8', planned: true },
    { id: 'plan-w6-po-bench-1', date: '2026-10-05', sets: '1', weight: '115', reps: '2', note: 'PLÁN · T6 · OVERLOAD · RPE 9', planned: true },
    { id: 'plan-w6-po-bench-2', date: '2026-10-05', sets: '1', weight: '107.5', reps: '5', note: 'PLÁN · T6 · Back-off · RPE 8', planned: true },
    { id: 'plan-w6-po-bench-3', date: '2026-10-05', sets: '1', weight: '107.5', reps: '4', note: 'PLÁN · T6 · Back-off · RPE 8', planned: true },
    { id: 'plan-w7-po-bench-0', date: '2026-10-12', sets: '1', weight: '115', reps: '3', note: 'PLÁN · T7 · TOP · RPE 8-9', planned: true },
    { id: 'plan-w7-po-bench-1', date: '2026-10-12', sets: '1', weight: '117.5', reps: '2', note: 'PLÁN · T7 · OVERLOAD · RPE 9', planned: true },
    { id: 'plan-w7-po-bench-2', date: '2026-10-12', sets: '1', weight: '107.5', reps: '4', note: 'PLÁN · T7 · Back-off · RPE 8', planned: true },
    { id: 'plan-w7-po-bench-3', date: '2026-10-12', sets: '1', weight: '107.5', reps: '4', note: 'PLÁN · T7 · Back-off · RPE 8', planned: true },
    { id: 'plan-w8-po-bench-0', date: '2026-10-19', sets: '1', weight: '95', reps: '3', note: 'PLÁN · T8 · Deload · RPE 6-7', planned: true },
    { id: 'plan-w8-po-bench-1', date: '2026-10-19', sets: '1', weight: '95', reps: '3', note: 'PLÁN · T8 · Deload · RPE 6-7', planned: true },
    { id: 'plan-w8-po-bench-2', date: '2026-10-19', sets: '1', weight: '97.5', reps: '3', note: 'PLÁN · T8 · Deload · RPE 7', planned: true },
    { id: 'plan-w9-po-bench-0', date: '2026-10-26', sets: '1', weight: '112.5', reps: '3', note: 'PLÁN · T9 · Nájezd · RPE 8', planned: true },
    { id: 'plan-w9-po-bench-1', date: '2026-10-26', sets: '1', weight: '117.5', reps: '2', note: 'PLÁN · T9 · TOP · RPE 9', planned: true },
    { id: 'plan-w9-po-bench-2', date: '2026-10-26', sets: '1', weight: '107.5', reps: '5', note: 'PLÁN · T9 · Back-off · RPE 8', planned: true },
    { id: 'plan-w9-po-bench-3', date: '2026-10-26', sets: '1', weight: '107.5', reps: '5', note: 'PLÁN · T9 · Back-off · RPE 8', planned: true },
    { id: 'plan-w10-po-bench-0', date: '2026-11-02', sets: '1', weight: '115', reps: '2', note: 'PLÁN · T10 · Nájezd · RPE 8', planned: true },
    { id: 'plan-w10-po-bench-1', date: '2026-11-02', sets: '1', weight: '120', reps: '1', note: 'PLÁN · T10 · TOP single · RPE 9', planned: true },
    { id: 'plan-w10-po-bench-2', date: '2026-11-02', sets: '1', weight: '110', reps: '4', note: 'PLÁN · T10 · Back-off · RPE 8', planned: true },
    { id: 'plan-w10-po-bench-3', date: '2026-11-02', sets: '1', weight: '110', reps: '3', note: 'PLÁN · T10 · Back-off · RPE 8', planned: true },
    { id: 'plan-w11-po-bench-0', date: '2026-11-09', sets: '1', weight: '117.5', reps: '2', note: 'PLÁN · T11 · Nájezd · RPE 8-9', planned: true },
    { id: 'plan-w11-po-bench-1', date: '2026-11-09', sets: '1', weight: '122.5', reps: '1', note: 'PLÁN · T11 · TOP single · RPE 9', planned: true },
    { id: 'plan-w11-po-bench-2', date: '2026-11-09', sets: '1', weight: '112.5', reps: '3', note: 'PLÁN · T11 · Back-off · RPE 8', planned: true },
    { id: 'plan-w11-po-bench-3', date: '2026-11-09', sets: '1', weight: '112.5', reps: '3', note: 'PLÁN · T11 · Back-off · RPE 8', planned: true },
    { id: 'plan-w12-po-bench-0', date: '2026-11-16', sets: '1', weight: '115', reps: '1', note: 'PLÁN · T12 · Opener · RPE 7', planned: true },
    { id: 'plan-w12-po-bench-1', date: '2026-11-16', sets: '1', weight: '107.5', reps: '2', note: 'PLÁN · T12 · Druhá · RPE 7', planned: true },
    { id: 'plan-w12-po-bench-2', date: '2026-11-16', sets: '1', weight: '102.5', reps: '3', note: 'PLÁN · T12 · Objem · RPE 7', planned: true },
  ],
  'bicep-curl': [
    { id: 'plan-w1-po-bicep-curl', date: '2026-08-31', sets: '3', weight: '0', reps: '10–12', note: 'PLÁN · T1 · 3 × 10–12 · střední', planned: true },
    { id: 'plan-w2-po-bicep-curl', date: '2026-09-07', sets: '3', weight: '0', reps: '10–12', note: 'PLÁN · T2 · 3 × 10–12 · střední', planned: true },
    { id: 'plan-w3-po-bicep-curl', date: '2026-09-14', sets: '3', weight: '0', reps: '6–8', note: 'PLÁN · T3 · 3 × 6–8 · střední', planned: true },
    { id: 'plan-w5-po-bicep-curl', date: '2026-09-28', sets: '3', weight: '0', reps: '6–8', note: 'PLÁN · T5 · 3 × 6–8 · střední', planned: true },
    { id: 'plan-w6-po-bicep-curl', date: '2026-10-05', sets: '3', weight: '0', reps: '10–12', note: 'PLÁN · T6 · 3 × 10–12 · střední', planned: true },
    { id: 'plan-w7-po-bicep-curl', date: '2026-10-12', sets: '3', weight: '0', reps: '6–8', note: 'PLÁN · T7 · 3 × 6–8 · střední', planned: true },
    { id: 'plan-w9-po-bicep-curl', date: '2026-10-26', sets: '3', weight: '0', reps: '6–8', note: 'PLÁN · T9 · 3 × 6–8 · střední', planned: true },
    { id: 'plan-w10-po-bicep-curl', date: '2026-11-02', sets: '3', weight: '0', reps: '10–12', note: 'PLÁN · T10 · 3 × 10–12 · střední', planned: true },
    { id: 'plan-w11-po-bicep-curl', date: '2026-11-09', sets: '3', weight: '0', reps: '6–8', note: 'PLÁN · T11 · 3 × 6–8 · střední', planned: true },
    { id: 'plan-w12-po-bicep-curl', date: '2026-11-16', sets: '3', weight: '0', reps: '10–12', note: 'PLÁN · T12 · 3 × 10–12 · střední', planned: true },
  ],
  'bicep-curl-2': [
    { id: 'plan-w1-ct-bicep-curl-2', date: '2026-09-03', sets: '3', weight: '0', reps: '8–10', note: 'PLÁN · T1 · 3 × 8–10 · střední', planned: true },
    { id: 'plan-w2-ct-bicep-curl-2', date: '2026-09-10', sets: '3', weight: '0', reps: '8–10', note: 'PLÁN · T2 · 3 × 8–10 · střední', planned: true },
    { id: 'plan-w3-ct-bicep-curl-2', date: '2026-09-17', sets: '3', weight: '0', reps: '8–10', note: 'PLÁN · T3 · 3 × 8–10 · střední', planned: true },
    { id: 'plan-w5-ct-bicep-curl-2', date: '2026-10-01', sets: '3', weight: '0', reps: '8–10', note: 'PLÁN · T5 · 3 × 8–10 · střední', planned: true },
    { id: 'plan-w6-ct-bicep-curl-2', date: '2026-10-08', sets: '3', weight: '0', reps: '8–10', note: 'PLÁN · T6 · 3 × 8–10 · střední', planned: true },
    { id: 'plan-w7-ct-bicep-curl-2', date: '2026-10-15', sets: '3', weight: '0', reps: '8–10', note: 'PLÁN · T7 · 3 × 8–10 · střední', planned: true },
    { id: 'plan-w9-ct-bicep-curl-2', date: '2026-10-29', sets: '3', weight: '0', reps: '8–10', note: 'PLÁN · T9 · 3 × 8–10 · střední', planned: true },
    { id: 'plan-w10-ct-bicep-curl-2', date: '2026-11-05', sets: '3', weight: '0', reps: '8–10', note: 'PLÁN · T10 · 3 × 8–10 · střední', planned: true },
    { id: 'plan-w11-ct-bicep-curl-2', date: '2026-11-12', sets: '3', weight: '0', reps: '8–10', note: 'PLÁN · T11 · 3 × 8–10 · střední', planned: true },
    { id: 'plan-w12-ct-bicep-curl-2', date: '2026-11-19', sets: '3', weight: '0', reps: '8–10', note: 'PLÁN · T12 · 3 × 8–10 · střední', planned: true },
  ],
  'bulgarian': [
    { id: 'plan-w1-ne-bulgarian', date: '2026-09-06', sets: '3', weight: '0', reps: '8–10/nohu', note: 'PLÁN · T1 · 3 × 8–10/nohu · 2× činka střední', planned: true },
    { id: 'plan-w2-ne-bulgarian', date: '2026-09-13', sets: '3', weight: '0', reps: '8–10/nohu', note: 'PLÁN · T2 · 3 × 8–10/nohu · 2× činka střední', planned: true },
    { id: 'plan-w3-ne-bulgarian', date: '2026-09-20', sets: '3', weight: '0', reps: '6/nohu', note: 'PLÁN · T3 · 3 × 6/nohu · 2× činka střední', planned: true },
  ],
  'chest-supported-row': [
    { id: 'plan-w5-ct-chest-supported-row', date: '2026-10-01', sets: '4', weight: '0', reps: '5', note: 'PLÁN · T5 · 4 × 5 · stroj těžká', planned: true },
    { id: 'plan-w6-ct-chest-supported-row', date: '2026-10-08', sets: '3', weight: '0', reps: '8–10', note: 'PLÁN · T6 · 3 × 8–10 · stroj střední', planned: true },
    { id: 'plan-w7-ct-chest-supported-row', date: '2026-10-15', sets: '4', weight: '0', reps: '5', note: 'PLÁN · T7 · 4 × 5 · stroj těžká', planned: true },
    { id: 'plan-w8-ct-chest-supported-row', date: '2026-10-22', sets: '2', weight: '0', reps: '8', note: 'PLÁN · T8 · 2 × 8 · stroj lehká', planned: true },
  ],
  'deadlift': [
    { id: 'plan-w1-ct-deadlift-0', date: '2026-09-03', sets: '1', weight: '180', reps: '8', note: 'PLÁN · T1 · Objemová · RPE 7-8', planned: true },
    { id: 'plan-w1-ct-deadlift-1', date: '2026-09-03', sets: '1', weight: '202.5', reps: '3', note: 'PLÁN · T1 · OVERLOAD · RPE 8', planned: true },
    { id: 'plan-w1-ct-deadlift-2', date: '2026-09-03', sets: '1', weight: '190', reps: '6', note: 'PLÁN · T1 · Back-off · RPE 7-8', planned: true },
    { id: 'plan-w2-ct-deadlift-0', date: '2026-09-10', sets: '1', weight: '185', reps: '8', note: 'PLÁN · T2 · Objemová · RPE 8', planned: true },
    { id: 'plan-w2-ct-deadlift-1', date: '2026-09-10', sets: '1', weight: '207.5', reps: '2', note: 'PLÁN · T2 · OVERLOAD · RPE 8', planned: true },
    { id: 'plan-w2-ct-deadlift-2', date: '2026-09-10', sets: '1', weight: '195', reps: '6', note: 'PLÁN · T2 · Back-off · RPE 8', planned: true },
    { id: 'plan-w3-ct-deadlift-0', date: '2026-09-17', sets: '1', weight: '187.5', reps: '6', note: 'PLÁN · T3 · Objemová · RPE 8', planned: true },
    { id: 'plan-w3-ct-deadlift-1', date: '2026-09-17', sets: '1', weight: '212.5', reps: '2', note: 'PLÁN · T3 · OVERLOAD · RPE 8-9', planned: true },
    { id: 'plan-w3-ct-deadlift-2', date: '2026-09-17', sets: '1', weight: '197.5', reps: '6', note: 'PLÁN · T3 · Back-off · RPE 8', planned: true },
    { id: 'plan-w4-ct-deadlift-0', date: '2026-09-24', sets: '1', weight: '160', reps: '5', note: 'PLÁN · T4 · Deload · RPE 6', planned: true },
    { id: 'plan-w4-ct-deadlift-1', date: '2026-09-24', sets: '1', weight: '160', reps: '5', note: 'PLÁN · T4 · Deload · RPE 6', planned: true },
    { id: 'plan-w4-ct-deadlift-2', date: '2026-09-24', sets: '1', weight: '165', reps: '5', note: 'PLÁN · T4 · Deload · RPE 6-7', planned: true },
    { id: 'plan-w5-ct-deadlift-0', date: '2026-10-01', sets: '1', weight: '195', reps: '5', note: 'PLÁN · T5 · TOP · RPE 8', planned: true },
    { id: 'plan-w5-ct-deadlift-1', date: '2026-10-01', sets: '1', weight: '205', reps: '3', note: 'PLÁN · T5 · OVERLOAD · RPE 8-9', planned: true },
    { id: 'plan-w5-ct-deadlift-2', date: '2026-10-01', sets: '1', weight: '187.5', reps: '5', note: 'PLÁN · T5 · Back-off · RPE 8', planned: true },
    { id: 'plan-w6-ct-deadlift-0', date: '2026-10-08', sets: '1', weight: '200', reps: '4', note: 'PLÁN · T6 · TOP · RPE 8', planned: true },
    { id: 'plan-w6-ct-deadlift-1', date: '2026-10-08', sets: '1', weight: '210', reps: '2', note: 'PLÁN · T6 · OVERLOAD · RPE 9', planned: true },
    { id: 'plan-w6-ct-deadlift-2', date: '2026-10-08', sets: '1', weight: '192.5', reps: '5', note: 'PLÁN · T6 · Back-off · RPE 8', planned: true },
    { id: 'plan-w7-ct-deadlift-0', date: '2026-10-15', sets: '1', weight: '207.5', reps: '3', note: 'PLÁN · T7 · TOP · RPE 8-9', planned: true },
    { id: 'plan-w7-ct-deadlift-1', date: '2026-10-15', sets: '1', weight: '215', reps: '2', note: 'PLÁN · T7 · OVERLOAD · RPE 9', planned: true },
    { id: 'plan-w7-ct-deadlift-2', date: '2026-10-15', sets: '1', weight: '195', reps: '4', note: 'PLÁN · T7 · Back-off · RPE 8', planned: true },
    { id: 'plan-w8-ct-deadlift-0', date: '2026-10-22', sets: '1', weight: '172.5', reps: '3', note: 'PLÁN · T8 · Deload · RPE 6-7', planned: true },
    { id: 'plan-w8-ct-deadlift-1', date: '2026-10-22', sets: '1', weight: '172.5', reps: '3', note: 'PLÁN · T8 · Deload · RPE 6-7', planned: true },
    { id: 'plan-w8-ct-deadlift-2', date: '2026-10-22', sets: '1', weight: '177.5', reps: '3', note: 'PLÁN · T8 · Deload · RPE 7', planned: true },
    { id: 'plan-w9-ct-deadlift-0', date: '2026-10-29', sets: '1', weight: '202.5', reps: '3', note: 'PLÁN · T9 · Nájezd · RPE 8', planned: true },
    { id: 'plan-w9-ct-deadlift-1', date: '2026-10-29', sets: '1', weight: '215', reps: '2', note: 'PLÁN · T9 · TOP · RPE 9', planned: true },
    { id: 'plan-w9-ct-deadlift-2', date: '2026-10-29', sets: '1', weight: '195', reps: '5', note: 'PLÁN · T9 · Back-off · RPE 8', planned: true },
    { id: 'plan-w10-ct-deadlift-0', date: '2026-11-05', sets: '1', weight: '207.5', reps: '2', note: 'PLÁN · T10 · Nájezd · RPE 8', planned: true },
    { id: 'plan-w10-ct-deadlift-1', date: '2026-11-05', sets: '1', weight: '217.5', reps: '1', note: 'PLÁN · T10 · TOP single · RPE 9', planned: true },
    { id: 'plan-w10-ct-deadlift-2', date: '2026-11-05', sets: '1', weight: '200', reps: '4', note: 'PLÁN · T10 · Back-off · RPE 8', planned: true },
    { id: 'plan-w11-ct-deadlift-0', date: '2026-11-12', sets: '1', weight: '212.5', reps: '2', note: 'PLÁN · T11 · Nájezd · RPE 8-9', planned: true },
    { id: 'plan-w11-ct-deadlift-1', date: '2026-11-12', sets: '1', weight: '222.5', reps: '1', note: 'PLÁN · T11 · TOP single · RPE 9', planned: true },
    { id: 'plan-w11-ct-deadlift-2', date: '2026-11-12', sets: '1', weight: '202.5', reps: '3', note: 'PLÁN · T11 · Back-off · RPE 8', planned: true },
    { id: 'plan-w12-ct-deadlift-0', date: '2026-11-19', sets: '1', weight: '207.5', reps: '1', note: 'PLÁN · T12 · Opener · RPE 7', planned: true },
    { id: 'plan-w12-ct-deadlift-1', date: '2026-11-19', sets: '1', weight: '195', reps: '2', note: 'PLÁN · T12 · Druhá · RPE 7', planned: true },
    { id: 'plan-w12-ct-deadlift-2', date: '2026-11-19', sets: '1', weight: '185', reps: '3', note: 'PLÁN · T12 · Objem · RPE 7', planned: true },
  ],
  'face-pulls': [
    { id: 'plan-w1-po-face-pulls', date: '2026-08-31', sets: '3', weight: '0', reps: '15–20', note: 'PLÁN · T1 · 3 × 15–20 · lehká', planned: true },
    { id: 'plan-w2-po-face-pulls', date: '2026-09-07', sets: '3', weight: '0', reps: '15–20', note: 'PLÁN · T2 · 3 × 15–20 · lehká', planned: true },
    { id: 'plan-w4-po-face-pulls', date: '2026-09-21', sets: '3', weight: '0', reps: '15', note: 'PLÁN · T4 · 3 × 15 · lehká', planned: true },
    { id: 'plan-w6-po-face-pulls', date: '2026-10-05', sets: '3', weight: '0', reps: '15–20', note: 'PLÁN · T6 · 3 × 15–20 · lehká', planned: true },
    { id: 'plan-w8-po-face-pulls', date: '2026-10-19', sets: '3', weight: '0', reps: '15', note: 'PLÁN · T8 · 3 × 15 · lehká', planned: true },
    { id: 'plan-w10-po-face-pulls', date: '2026-11-02', sets: '3', weight: '0', reps: '15–20', note: 'PLÁN · T10 · 3 × 15–20 · lehká', planned: true },
    { id: 'plan-w12-po-face-pulls', date: '2026-11-16', sets: '3', weight: '0', reps: '15–20', note: 'PLÁN · T12 · 3 × 15–20 · lehká', planned: true },
  ],
  'ghd': [
    { id: 'plan-w5-ct-ghd', date: '2026-10-01', sets: '3', weight: '0', reps: '4–6', note: 'PLÁN · T5 · 3 × 4–6 · vlastní', planned: true },
    { id: 'plan-w7-ct-ghd', date: '2026-10-15', sets: '3', weight: '0', reps: '4–6', note: 'PLÁN · T7 · 3 × 4–6 · vlastní', planned: true },
  ],
  'leg-press': [
    { id: 'plan-w9-ne-leg-press', date: '2026-11-01', sets: '4', weight: '0', reps: '6–8', note: 'PLÁN · T9 · 4 × 6–8 · stroj střední–těžká, RPE 8', planned: true },
    { id: 'plan-w10-ne-leg-press', date: '2026-11-08', sets: '3', weight: '0', reps: '10–12', note: 'PLÁN · T10 · 3 × 10–12 · stroj střední–těžká, RPE 8', planned: true },
    { id: 'plan-w11-ne-leg-press', date: '2026-11-15', sets: '4', weight: '0', reps: '6–8', note: 'PLÁN · T11 · 4 × 6–8 · stroj střední–těžká, RPE 8', planned: true },
    { id: 'plan-w12-ne-leg-press', date: '2026-11-22', sets: '3', weight: '0', reps: '10–12', note: 'PLÁN · T12 · 3 × 10–12 · stroj střední–těžká, RPE 8', planned: true },
  ],
  'long-pause-bench': [
    { id: 'plan-w5-po-long-pause-bench', date: '2026-09-28', sets: '3', weight: '102.5', reps: '4', note: 'PLÁN · T5 · 3 × 4', planned: true },
    { id: 'plan-w7-po-long-pause-bench', date: '2026-10-12', sets: '3', weight: '102.5', reps: '4', note: 'PLÁN · T7 · 3 × 4', planned: true },
  ],
  'nordic-curls': [
    { id: 'plan-w3-ct-nordic-curls', date: '2026-09-17', sets: '3', weight: '0', reps: '4–6', note: 'PLÁN · T3 · 3 × 4–6 · vlastní', planned: true },
    { id: 'plan-w9-ct-nordic-curls', date: '2026-10-29', sets: '3', weight: '0', reps: '4–6', note: 'PLÁN · T9 · 3 × 4–6 · vlastní', planned: true },
    { id: 'plan-w11-ct-nordic-curls', date: '2026-11-12', sets: '3', weight: '0', reps: '4–6', note: 'PLÁN · T11 · 3 × 4–6 · vlastní', planned: true },
  ],
  'pallof': [
    { id: 'plan-w1-ne-pallof', date: '2026-09-06', sets: '2', weight: '0', reps: '10/str.', note: 'PLÁN · T1 · 2 × 10/str. · lehká', planned: true },
    { id: 'plan-w2-ne-pallof', date: '2026-09-13', sets: '2', weight: '0', reps: '10/str.', note: 'PLÁN · T2 · 2 × 10/str. · lehká', planned: true },
    { id: 'plan-w3-ne-pallof', date: '2026-09-20', sets: '2', weight: '0', reps: '10/str.', note: 'PLÁN · T3 · 2 × 10/str. · lehká', planned: true },
    { id: 'plan-w5-ne-pallof', date: '2026-10-04', sets: '2', weight: '0', reps: '10/str.', note: 'PLÁN · T5 · 2 × 10/str. · lehká', planned: true },
    { id: 'plan-w6-ne-pallof', date: '2026-10-11', sets: '2', weight: '0', reps: '10/str.', note: 'PLÁN · T6 · 2 × 10/str. · lehká', planned: true },
    { id: 'plan-w7-ne-pallof', date: '2026-10-18', sets: '2', weight: '0', reps: '10/str.', note: 'PLÁN · T7 · 2 × 10/str. · lehká', planned: true },
    { id: 'plan-w9-ne-pallof', date: '2026-11-01', sets: '2', weight: '0', reps: '10/str.', note: 'PLÁN · T9 · 2 × 10/str. · lehká', planned: true },
    { id: 'plan-w10-ne-pallof', date: '2026-11-08', sets: '2', weight: '0', reps: '10/str.', note: 'PLÁN · T10 · 2 × 10/str. · lehká', planned: true },
    { id: 'plan-w11-ne-pallof', date: '2026-11-15', sets: '2', weight: '0', reps: '10/str.', note: 'PLÁN · T11 · 2 × 10/str. · lehká', planned: true },
    { id: 'plan-w12-ne-pallof', date: '2026-11-22', sets: '2', weight: '0', reps: '10/str.', note: 'PLÁN · T12 · 2 × 10/str. · lehká', planned: true },
  ],
  'pause-squat': [
    { id: 'plan-w1-ne-pause-squat', date: '2026-09-06', sets: '3', weight: '132.5', reps: '5', note: 'PLÁN · T1 · 3 × 5', planned: true },
    { id: 'plan-w2-ne-pause-squat', date: '2026-09-13', sets: '3', weight: '132.5', reps: '5', note: 'PLÁN · T2 · 3 × 5', planned: true },
    { id: 'plan-w3-ne-pause-squat', date: '2026-09-20', sets: '3', weight: '145', reps: '3', note: 'PLÁN · T3 · 3 × 3', planned: true },
    { id: 'plan-w4-ne-pause-squat', date: '2026-09-27', sets: '2', weight: '115', reps: '5', note: 'PLÁN · T4 · 2 × 5', planned: true },
    { id: 'plan-w8-ne-pause-squat', date: '2026-10-25', sets: '2', weight: '125', reps: '3', note: 'PLÁN · T8 · 2 × 3', planned: true },
    { id: 'plan-w9-ne-pause-squat', date: '2026-11-01', sets: '3', weight: '147.5', reps: '3', note: 'PLÁN · T9 · 3 × 3', planned: true },
    { id: 'plan-w10-ne-pause-squat', date: '2026-11-08', sets: '3', weight: '137.5', reps: '5', note: 'PLÁN · T10 · 3 × 5', planned: true },
    { id: 'plan-w11-ne-pause-squat', date: '2026-11-15', sets: '3', weight: '147.5', reps: '3', note: 'PLÁN · T11 · 3 × 3', planned: true },
    { id: 'plan-w12-ne-pause-squat', date: '2026-11-22', sets: '3', weight: '147.5', reps: '3', note: 'PLÁN · T12 · 3 × 3', planned: true },
  ],
  'paused-bench': [
    { id: 'plan-w3-po-paused-bench', date: '2026-09-14', sets: '3', weight: '105', reps: '4', note: 'PLÁN · T3 · 3 × 4', planned: true },
  ],
  'pendlay-row': [
    { id: 'plan-w9-ct-pendlay-row', date: '2026-10-29', sets: '4', weight: '97.5', reps: '5', note: 'PLÁN · T9 · 4 × 5', planned: true },
    { id: 'plan-w10-ct-pendlay-row', date: '2026-11-05', sets: '3', weight: '82.5', reps: '8–10', note: 'PLÁN · T10 · 3 × 8–10', planned: true },
    { id: 'plan-w11-ct-pendlay-row', date: '2026-11-12', sets: '4', weight: '97.5', reps: '5', note: 'PLÁN · T11 · 4 × 5', planned: true },
    { id: 'plan-w12-ct-pendlay-row', date: '2026-11-19', sets: '3', weight: '82.5', reps: '8–10', note: 'PLÁN · T12 · 3 × 8–10', planned: true },
  ],
  'pin-press': [
    { id: 'plan-w9-po-pin-press', date: '2026-10-26', sets: '3', weight: '107.5', reps: '4', note: 'PLÁN · T9 · 3 × 4', planned: true },
    { id: 'plan-w11-po-pin-press', date: '2026-11-09', sets: '3', weight: '107.5', reps: '4', note: 'PLÁN · T11 · 3 × 4', planned: true },
  ],
  'pin-squat': [
    { id: 'plan-w5-ne-pin-squat', date: '2026-10-04', sets: '3', weight: '145', reps: '3', note: 'PLÁN · T5 · 3 × 3', planned: true },
    { id: 'plan-w6-ne-pin-squat', date: '2026-10-11', sets: '3', weight: '132.5', reps: '5', note: 'PLÁN · T6 · 3 × 5', planned: true },
    { id: 'plan-w7-ne-pin-squat', date: '2026-10-18', sets: '3', weight: '145', reps: '3', note: 'PLÁN · T7 · 3 × 3', planned: true },
  ],
  'pullup': [
    { id: 'plan-w1-po-pullup', date: '2026-08-31', sets: '3', weight: '0', reps: '8', note: 'PLÁN · T1 · 3 × 8 · vlastní', planned: true },
    { id: 'plan-w2-po-pullup', date: '2026-09-07', sets: '3', weight: '0', reps: '8', note: 'PLÁN · T2 · 3 × 8 · vlastní', planned: true },
    { id: 'plan-w3-po-pullup', date: '2026-09-14', sets: '3', weight: '0', reps: '5', note: 'PLÁN · T3 · 3 × 5 · +5–10 kg', planned: true },
    { id: 'plan-w4-po-pullup', date: '2026-09-21', sets: '2', weight: '0', reps: '6', note: 'PLÁN · T4 · 2 × 6 · vlastní', planned: true },
    { id: 'plan-w5-po-pullup', date: '2026-09-28', sets: '3', weight: '0', reps: '5', note: 'PLÁN · T5 · 3 × 5 · +5–10 kg', planned: true },
    { id: 'plan-w6-po-pullup', date: '2026-10-05', sets: '3', weight: '0', reps: '8', note: 'PLÁN · T6 · 3 × 8 · vlastní', planned: true },
    { id: 'plan-w7-po-pullup', date: '2026-10-12', sets: '3', weight: '0', reps: '5', note: 'PLÁN · T7 · 3 × 5 · +5–10 kg', planned: true },
    { id: 'plan-w8-po-pullup', date: '2026-10-19', sets: '2', weight: '0', reps: '6', note: 'PLÁN · T8 · 2 × 6 · vlastní', planned: true },
    { id: 'plan-w9-po-pullup', date: '2026-10-26', sets: '3', weight: '0', reps: '5', note: 'PLÁN · T9 · 3 × 5 · +5–10 kg', planned: true },
    { id: 'plan-w10-po-pullup', date: '2026-11-02', sets: '3', weight: '0', reps: '8', note: 'PLÁN · T10 · 3 × 8 · vlastní', planned: true },
    { id: 'plan-w11-po-pullup', date: '2026-11-09', sets: '3', weight: '0', reps: '5', note: 'PLÁN · T11 · 3 × 5 · +5–10 kg', planned: true },
    { id: 'plan-w12-po-pullup', date: '2026-11-16', sets: '3', weight: '0', reps: '8', note: 'PLÁN · T12 · 3 × 8 · vlastní', planned: true },
  ],
  'pullup-back': [
    { id: 'plan-w1-ct-pullup-back', date: '2026-09-03', sets: '3', weight: '0', reps: '8', note: 'PLÁN · T1 · 3 × 8 · vlastní', planned: true },
    { id: 'plan-w2-ct-pullup-back', date: '2026-09-10', sets: '3', weight: '0', reps: '8', note: 'PLÁN · T2 · 3 × 8 · vlastní', planned: true },
    { id: 'plan-w3-ct-pullup-back', date: '2026-09-17', sets: '3', weight: '0', reps: '5', note: 'PLÁN · T3 · 3 × 5 · +5–10 kg', planned: true },
    { id: 'plan-w4-ct-pullup-back', date: '2026-09-24', sets: '2', weight: '0', reps: '6', note: 'PLÁN · T4 · 2 × 6 · vlastní', planned: true },
    { id: 'plan-w5-ct-pullup-back', date: '2026-10-01', sets: '3', weight: '0', reps: '5', note: 'PLÁN · T5 · 3 × 5 · +5–10 kg', planned: true },
    { id: 'plan-w6-ct-pullup-back', date: '2026-10-08', sets: '3', weight: '0', reps: '8', note: 'PLÁN · T6 · 3 × 8 · vlastní', planned: true },
    { id: 'plan-w7-ct-pullup-back', date: '2026-10-15', sets: '3', weight: '0', reps: '5', note: 'PLÁN · T7 · 3 × 5 · +5–10 kg', planned: true },
    { id: 'plan-w8-ct-pullup-back', date: '2026-10-22', sets: '2', weight: '0', reps: '6', note: 'PLÁN · T8 · 2 × 6 · vlastní', planned: true },
    { id: 'plan-w9-ct-pullup-back', date: '2026-10-29', sets: '3', weight: '0', reps: '5', note: 'PLÁN · T9 · 3 × 5 · +5–10 kg', planned: true },
    { id: 'plan-w10-ct-pullup-back', date: '2026-11-05', sets: '3', weight: '0', reps: '8', note: 'PLÁN · T10 · 3 × 8 · vlastní', planned: true },
    { id: 'plan-w11-ct-pullup-back', date: '2026-11-12', sets: '3', weight: '0', reps: '5', note: 'PLÁN · T11 · 3 × 5 · +5–10 kg', planned: true },
    { id: 'plan-w12-ct-pullup-back', date: '2026-11-19', sets: '3', weight: '0', reps: '8', note: 'PLÁN · T12 · 3 × 8 · vlastní', planned: true },
  ],
  'spoto': [
    { id: 'plan-w1-po-spoto', date: '2026-08-31', sets: '3', weight: '100', reps: '6', note: 'PLÁN · T1 · 3 × 6', planned: true },
    { id: 'plan-w2-po-spoto', date: '2026-09-07', sets: '3', weight: '100', reps: '6', note: 'PLÁN · T2 · 3 × 6', planned: true },
    { id: 'plan-w6-po-spoto', date: '2026-10-05', sets: '3', weight: '100', reps: '6', note: 'PLÁN · T6 · 3 × 6', planned: true },
    { id: 'plan-w10-po-spoto', date: '2026-11-02', sets: '3', weight: '102.5', reps: '6', note: 'PLÁN · T10 · 3 × 6', planned: true },
    { id: 'plan-w12-po-spoto', date: '2026-11-16', sets: '3', weight: '102.5', reps: '6', note: 'PLÁN · T12 · 3 × 6', planned: true },
  ],
  'squat': [
    { id: 'plan-w1-ne-squat-0', date: '2026-09-06', sets: '1', weight: '145', reps: '8', note: 'PLÁN · T1 · Objemová · RPE 7-8', planned: true },
    { id: 'plan-w1-ne-squat-1', date: '2026-09-06', sets: '1', weight: '162.5', reps: '3', note: 'PLÁN · T1 · OVERLOAD · RPE 8', planned: true },
    { id: 'plan-w1-ne-squat-2', date: '2026-09-06', sets: '1', weight: '152.5', reps: '6', note: 'PLÁN · T1 · Back-off · RPE 7-8', planned: true },
    { id: 'plan-w1-ne-squat-3', date: '2026-09-06', sets: '1', weight: '152.5', reps: '6', note: 'PLÁN · T1 · Back-off · RPE 7-8', planned: true },
    { id: 'plan-w2-ne-squat-0', date: '2026-09-13', sets: '1', weight: '147.5', reps: '8', note: 'PLÁN · T2 · Objemová · RPE 8', planned: true },
    { id: 'plan-w2-ne-squat-1', date: '2026-09-13', sets: '1', weight: '167.5', reps: '2', note: 'PLÁN · T2 · OVERLOAD · RPE 8', planned: true },
    { id: 'plan-w2-ne-squat-2', date: '2026-09-13', sets: '1', weight: '152.5', reps: '6', note: 'PLÁN · T2 · Back-off · RPE 8', planned: true },
    { id: 'plan-w2-ne-squat-3', date: '2026-09-13', sets: '1', weight: '152.5', reps: '5', note: 'PLÁN · T2 · Back-off · RPE 8', planned: true },
    { id: 'plan-w3-ne-squat-0', date: '2026-09-20', sets: '1', weight: '152.5', reps: '6', note: 'PLÁN · T3 · Objemová · RPE 8', planned: true },
    { id: 'plan-w3-ne-squat-1', date: '2026-09-20', sets: '1', weight: '170', reps: '2', note: 'PLÁN · T3 · OVERLOAD · RPE 8-9', planned: true },
    { id: 'plan-w3-ne-squat-2', date: '2026-09-20', sets: '1', weight: '155', reps: '6', note: 'PLÁN · T3 · Back-off · RPE 8', planned: true },
    { id: 'plan-w3-ne-squat-3', date: '2026-09-20', sets: '1', weight: '155', reps: '5', note: 'PLÁN · T3 · Back-off · RPE 8', planned: true },
    { id: 'plan-w4-ne-squat-0', date: '2026-09-27', sets: '1', weight: '130', reps: '5', note: 'PLÁN · T4 · Deload · RPE 6', planned: true },
    { id: 'plan-w4-ne-squat-1', date: '2026-09-27', sets: '1', weight: '130', reps: '5', note: 'PLÁN · T4 · Deload · RPE 6', planned: true },
    { id: 'plan-w4-ne-squat-2', date: '2026-09-27', sets: '1', weight: '132.5', reps: '5', note: 'PLÁN · T4 · Deload · RPE 6-7', planned: true },
    { id: 'plan-w5-ne-squat-0', date: '2026-10-04', sets: '1', weight: '157.5', reps: '5', note: 'PLÁN · T5 · TOP · RPE 8', planned: true },
    { id: 'plan-w5-ne-squat-1', date: '2026-10-04', sets: '1', weight: '165', reps: '3', note: 'PLÁN · T5 · OVERLOAD · RPE 8-9', planned: true },
    { id: 'plan-w5-ne-squat-2', date: '2026-10-04', sets: '1', weight: '152.5', reps: '5', note: 'PLÁN · T5 · Back-off · RPE 8', planned: true },
    { id: 'plan-w5-ne-squat-3', date: '2026-10-04', sets: '1', weight: '152.5', reps: '5', note: 'PLÁN · T5 · Back-off · RPE 8', planned: true },
    { id: 'plan-w6-ne-squat-0', date: '2026-10-11', sets: '1', weight: '160', reps: '4', note: 'PLÁN · T6 · TOP · RPE 8', planned: true },
    { id: 'plan-w6-ne-squat-1', date: '2026-10-11', sets: '1', weight: '167.5', reps: '2', note: 'PLÁN · T6 · OVERLOAD · RPE 9', planned: true },
    { id: 'plan-w6-ne-squat-2', date: '2026-10-11', sets: '1', weight: '155', reps: '5', note: 'PLÁN · T6 · Back-off · RPE 8', planned: true },
    { id: 'plan-w6-ne-squat-3', date: '2026-10-11', sets: '1', weight: '155', reps: '4', note: 'PLÁN · T6 · Back-off · RPE 8', planned: true },
    { id: 'plan-w7-ne-squat-0', date: '2026-10-18', sets: '1', weight: '167.5', reps: '3', note: 'PLÁN · T7 · TOP · RPE 8-9', planned: true },
    { id: 'plan-w7-ne-squat-1', date: '2026-10-18', sets: '1', weight: '172.5', reps: '2', note: 'PLÁN · T7 · OVERLOAD · RPE 9', planned: true },
    { id: 'plan-w7-ne-squat-2', date: '2026-10-18', sets: '1', weight: '157.5', reps: '4', note: 'PLÁN · T7 · Back-off · RPE 8', planned: true },
    { id: 'plan-w7-ne-squat-3', date: '2026-10-18', sets: '1', weight: '157.5', reps: '4', note: 'PLÁN · T7 · Back-off · RPE 8', planned: true },
    { id: 'plan-w8-ne-squat-0', date: '2026-10-25', sets: '1', weight: '140', reps: '3', note: 'PLÁN · T8 · Deload · RPE 6-7', planned: true },
    { id: 'plan-w8-ne-squat-1', date: '2026-10-25', sets: '1', weight: '140', reps: '3', note: 'PLÁN · T8 · Deload · RPE 6-7', planned: true },
    { id: 'plan-w8-ne-squat-2', date: '2026-10-25', sets: '1', weight: '142.5', reps: '3', note: 'PLÁN · T8 · Deload · RPE 7', planned: true },
    { id: 'plan-w9-ne-squat-0', date: '2026-11-01', sets: '1', weight: '162.5', reps: '3', note: 'PLÁN · T9 · Nájezd · RPE 8', planned: true },
    { id: 'plan-w9-ne-squat-1', date: '2026-11-01', sets: '1', weight: '172.5', reps: '2', note: 'PLÁN · T9 · TOP · RPE 9', planned: true },
    { id: 'plan-w9-ne-squat-2', date: '2026-11-01', sets: '1', weight: '157.5', reps: '5', note: 'PLÁN · T9 · Back-off · RPE 8', planned: true },
    { id: 'plan-w9-ne-squat-3', date: '2026-11-01', sets: '1', weight: '157.5', reps: '5', note: 'PLÁN · T9 · Back-off · RPE 8', planned: true },
    { id: 'plan-w10-ne-squat-0', date: '2026-11-08', sets: '1', weight: '167.5', reps: '2', note: 'PLÁN · T10 · Nájezd · RPE 8', planned: true },
    { id: 'plan-w10-ne-squat-1', date: '2026-11-08', sets: '1', weight: '175', reps: '1', note: 'PLÁN · T10 · TOP single · RPE 9', planned: true },
    { id: 'plan-w10-ne-squat-2', date: '2026-11-08', sets: '1', weight: '160', reps: '4', note: 'PLÁN · T10 · Back-off · RPE 8', planned: true },
    { id: 'plan-w10-ne-squat-3', date: '2026-11-08', sets: '1', weight: '160', reps: '3', note: 'PLÁN · T10 · Back-off · RPE 8', planned: true },
    { id: 'plan-w11-ne-squat-0', date: '2026-11-15', sets: '1', weight: '170', reps: '2', note: 'PLÁN · T11 · Nájezd · RPE 8-9', planned: true },
    { id: 'plan-w11-ne-squat-1', date: '2026-11-15', sets: '1', weight: '180', reps: '1', note: 'PLÁN · T11 · TOP single · RPE 9', planned: true },
    { id: 'plan-w11-ne-squat-2', date: '2026-11-15', sets: '1', weight: '162.5', reps: '3', note: 'PLÁN · T11 · Back-off · RPE 8', planned: true },
    { id: 'plan-w11-ne-squat-3', date: '2026-11-15', sets: '1', weight: '162.5', reps: '3', note: 'PLÁN · T11 · Back-off · RPE 8', planned: true },
    { id: 'plan-w12-ne-squat-0', date: '2026-11-22', sets: '1', weight: '167.5', reps: '1', note: 'PLÁN · T12 · Opener · RPE 7', planned: true },
    { id: 'plan-w12-ne-squat-1', date: '2026-11-22', sets: '1', weight: '157.5', reps: '2', note: 'PLÁN · T12 · Druhá · RPE 7', planned: true },
    { id: 'plan-w12-ne-squat-2', date: '2026-11-22', sets: '1', weight: '147.5', reps: '3', note: 'PLÁN · T12 · Objem · RPE 7', planned: true },
  ],
  'triceps-overhead': [
    { id: 'plan-w5-po-triceps-overhead', date: '2026-09-28', sets: '3', weight: '0', reps: '8–10', note: 'PLÁN · T5 · 3 × 8–10 · střední', planned: true },
    { id: 'plan-w6-po-triceps-overhead', date: '2026-10-05', sets: '3', weight: '0', reps: '10–12', note: 'PLÁN · T6 · 3 × 10–12 · střední', planned: true },
    { id: 'plan-w7-po-triceps-overhead', date: '2026-10-12', sets: '3', weight: '0', reps: '8–10', note: 'PLÁN · T7 · 3 × 8–10 · střední', planned: true },
  ],
  'triceps-pushdown': [
    { id: 'plan-w1-po-triceps-pushdown', date: '2026-08-31', sets: '3', weight: '0', reps: '10–12', note: 'PLÁN · T1 · 3 × 10–12 · střední', planned: true },
    { id: 'plan-w2-po-triceps-pushdown', date: '2026-09-07', sets: '3', weight: '0', reps: '10–12', note: 'PLÁN · T2 · 3 × 10–12 · střední', planned: true },
    { id: 'plan-w3-po-triceps-pushdown', date: '2026-09-14', sets: '3', weight: '0', reps: '8–10', note: 'PLÁN · T3 · 3 × 8–10 · střední', planned: true },
  ],
  'triceps-skull': [
    { id: 'plan-w9-po-triceps-skull', date: '2026-10-26', sets: '3', weight: '0', reps: '8–10', note: 'PLÁN · T9 · 3 × 8–10 · střední', planned: true },
    { id: 'plan-w10-po-triceps-skull', date: '2026-11-02', sets: '3', weight: '0', reps: '10–12', note: 'PLÁN · T10 · 3 × 10–12 · střední', planned: true },
    { id: 'plan-w11-po-triceps-skull', date: '2026-11-09', sets: '3', weight: '0', reps: '8–10', note: 'PLÁN · T11 · 3 × 8–10 · střední', planned: true },
    { id: 'plan-w12-po-triceps-skull', date: '2026-11-16', sets: '3', weight: '0', reps: '10–12', note: 'PLÁN · T12 · 3 × 10–12 · střední', planned: true },
  ],
  'walking-lunges': [
    { id: 'plan-w5-ne-walking-lunges', date: '2026-10-04', sets: '3', weight: '0', reps: '8/nohu', note: 'PLÁN · T5 · 3 × 8/nohu · 2× činka lehká–stř.', planned: true },
    { id: 'plan-w6-ne-walking-lunges', date: '2026-10-11', sets: '3', weight: '0', reps: '10/nohu', note: 'PLÁN · T6 · 3 × 10/nohu · 2× činka lehká–stř.', planned: true },
    { id: 'plan-w7-ne-walking-lunges', date: '2026-10-18', sets: '3', weight: '0', reps: '8/nohu', note: 'PLÁN · T7 · 3 × 8/nohu · 2× činka lehká–stř.', planned: true },
  ],
};

// T13–T18 (prosinec 2026) se předepisují generátorem z PHASE3_WEEKS, ne ručním literálem.
// Formát id je stejný: plan-w{týden}-{po|ct|ne}-{cvik}[-{index série}].
(() => {
  const KOD: Record<string, string> = { monday: 'po', thursday: 'ct', sunday: 'ne' };
  const OFF: Record<string, number> = { monday: 0, thursday: 3, sunday: 6 };
  for (const k of Object.keys(PLANNED_RECORDS)) {
    PLANNED_RECORDS[k] = PLANNED_RECORDS[k].filter(r => !/^plan-w(1[3-9]|2\d)-/.test(r.id));
    if (PLANNED_RECORDS[k].length === 0) delete PLANNED_RECORDS[k];
  }
  for (const w of PHASE3_WEEKS.filter(x => x.number >= 13)) {
    for (const d of w.days) {
      const kod = KOD[d.key];
      if (!kod) continue;
      const dt = new Date(w.dateFrom + 'T12:00:00Z');
      dt.setUTCDate(dt.getUTCDate() + OFF[d.key]);
      const date = dt.toISOString().slice(0, 10);
      for (const e of d.exercises) {
        const list = (PLANNED_RECORDS[e.id] ??= []);
        if (e.setPlan) {
          e.setPlan.forEach((s, i) => list.push({ id: `plan-w${w.number}-${kod}-${e.id}-${i}`, date, sets: '1', weight: s.weight, reps: s.reps, note: `PLÁN · T${w.number} · ${s.label}${s.rpe ? ' · RPE ' + s.rpe : ''}`, planned: true }));
        } else {
          const cislo = e.targetWeight && /^[0-9.]+$/.test(e.targetWeight) ? e.targetWeight : '0';
          const popis = cislo === '0' ? ` · ${e.targetWeight ?? 'vlastní'}` : '';
          list.push({ id: `plan-w${w.number}-${kod}-${e.id}`, date, sets: e.targetSets, weight: cislo, reps: e.targetReps, note: `PLÁN · T${w.number} · ${e.targetSets} × ${e.targetReps}${popis}`, planned: true });
        }
      }
    }
  }
})();
