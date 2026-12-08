export type Difficulty = "easy" | "medium" | "hard";

export type DifficultyMeta = {
  id: Difficulty;
  label: string;
  grade: string;
  shortGrade: string;
};

export type WordEntry = {
  word: string;
  topic: string;
  clue: string;
};

export type Rect = { x: number; y: number; w: number; h: number };
export type TabSpot = Rect & { id: Difficulty; label: string; shortGrade: string };
export type LetterKey = Rect & { letter: string };

export const DIFFICULTIES: DifficultyMeta[] = [
  { id: "easy", label: "Easy", grade: "4th grade", shortGrade: "4th" },
  { id: "medium", label: "Medium", grade: "5th grade", shortGrade: "5th" },
  { id: "hard", label: "Hard", grade: "6th grade", shortGrade: "6th" },
];

export const WORD_BANK: Record<Difficulty, WordEntry[]> = {
  easy: [
    { word: "RIVER", topic: "Geography", clue: "Flows downhill to the sea." },
    { word: "OCEAN", topic: "Geography", clue: "Huge body of salt water." },
    { word: "CLOUD", topic: "Weather", clue: "Floats high in the sky." },
    { word: "EARTH", topic: "Space", clue: "The planet we live on." },
    { word: "PLANT", topic: "Science", clue: "Grows from a seed in soil." },
    { word: "SHELL", topic: "Nature", clue: "Hard cover for a crab or snail." },
    { word: "TIGER", topic: "Animal", clue: "Big cat with orange stripes." },
    { word: "WHALE", topic: "Animal", clue: "Giant mammal of the sea." },
    { word: "ZEBRA", topic: "Animal", clue: "Horse-like animal with stripes." },
    { word: "BREAD", topic: "Food", clue: "Baked loaf for sandwiches." },
    { word: "CLOCK", topic: "School", clue: "Shows the hours and minutes." },
    { word: "FLUTE", topic: "Music", clue: "Woodwind played across the lips." },
    { word: "HEART", topic: "Science", clue: "Pumps blood through the body." },
    { word: "LIGHT", topic: "Science", clue: "Helps our eyes see colors." },
    { word: "TRAIN", topic: "Travel", clue: "Rides along steel tracks." },
    { word: "PLANET", topic: "Space", clue: "Orbits around the sun." },
    { word: "FOSSIL", topic: "Science", clue: "Old print saved inside rock." },
    { word: "FOREST", topic: "Nature", clue: "Large land full of trees." },
    { word: "ISLAND", topic: "Geography", clue: "Land with water all around." },
    { word: "MAGNET", topic: "Science", clue: "Pulls iron and steel toward it." },
  ],
  medium: [
    { word: "GRAVITY", topic: "Science", clue: "Pulls objects toward Earth." },
    { word: "VOLCANO", topic: "Science", clue: "Mountain that can erupt lava." },
    { word: "COMPASS", topic: "Geography", clue: "Tool whose needle points north." },
    { word: "HABITAT", topic: "Science", clue: "Natural home of an animal." },
    { word: "CLIMATE", topic: "Weather", clue: "Usual weather of a region." },
    { word: "PYRAMID", topic: "History", clue: "Ancient stone tomb in Egypt." },
    { word: "GLACIER", topic: "Geography", clue: "Slow-moving river of ice." },
    { word: "ECLIPSE", topic: "Space", clue: "Shadow hides the sun or moon." },
    { word: "MINERAL", topic: "Science", clue: "Natural crystal found in rocks." },
    { word: "CHAPTER", topic: "Reading", clue: "Main section of a book." },
    { word: "JOURNEY", topic: "Reading", clue: "A long trip from place to place." },
    { word: "ORCHARD", topic: "Nature", clue: "Field planted with fruit trees." },
    { word: "BATTERY", topic: "Science", clue: "Stores power for a circuit." },
    { word: "CRYSTAL", topic: "Science", clue: "Solid with neat flat faces." },
    { word: "EQUATOR", topic: "Geography", clue: "Line circling Earth's middle." },
    { word: "WEATHER", topic: "Science", clue: "Rain, wind, sun, or snow today." },
    { word: "POLYGON", topic: "Math", clue: "Closed shape with straight sides." },
    { word: "HORIZON", topic: "Nature", clue: "Line where sky meets the land." },
    { word: "FRACTION", topic: "Math", clue: "Equal part of a whole number." },
    { word: "MOUNTAIN", topic: "Geography", clue: "High peak rising over a valley." },
  ],
  hard: [
    { word: "ECOSYSTEM", topic: "Science", clue: "Living things and their habitat." },
    { word: "DEMOCRACY", topic: "History", clue: "People vote to choose leaders." },
    { word: "PENINSULA", topic: "Geography", clue: "Land with water on three sides." },
    { word: "ATMOSPHERE", topic: "Science", clue: "Layer of air around Earth." },
    { word: "SYMMETRY", topic: "Math", clue: "Both halves match each other." },
    { word: "METAPHOR", topic: "Reading", clue: "Compares without like or as." },
    { word: "CONTINENT", topic: "Geography", clue: "One of Earth's giant landmasses." },
    { word: "LABYRINTH", topic: "History", clue: "A maze of winding paths." },
    { word: "TELESCOPE", topic: "Space", clue: "Brings distant stars close." },
    { word: "CHRONICLE", topic: "Reading", clue: "Events told in time order." },
    { word: "PERIMETER", topic: "Math", clue: "Total distance around a shape." },
    { word: "AMPHIBIAN", topic: "Science", clue: "Lives in water and on land." },
    { word: "HIEROGLYPH", topic: "History", clue: "Ancient picture writing." },
    { word: "EXPONENT", topic: "Math", clue: "Tells how many times to multiply." },
    { word: "EVAPORATE", topic: "Science", clue: "Liquid turns into invisible gas." },
    { word: "ASTRONOMY", topic: "Space", clue: "Study of stars and planets." },
    { word: "NARRATOR", topic: "Reading", clue: "Voice that tells the story." },
    { word: "LONGITUDE", topic: "Geography", clue: "Map lines running pole to pole." },
    { word: "MIGRATION", topic: "Science", clue: "Seasonal travel of animals." },
    { word: "ALGORITHM", topic: "Math", clue: "Step-by-step plan to solve." },
  ],
};

export const HINT_BOX: Rect = { x: 296, y: 12, w: 78, h: 38 };
export const PAUSE_BOX: Rect = { x: 382, y: 12, w: 82, h: 38 };

export const HANGMAN_TABS: TabSpot[] = DIFFICULTIES.map((item, index) => ({
  id: item.id,
  label: item.label,
  shortGrade: item.shortGrade,
  x: 16 + index * 152,
  y: 58,
  w: 144,
  h: 40,
}));

const ROWS = ["ABCDEFGHI", "JKLMNOPQR", "STUVWXYZ"];

export const HANGMAN_KEYS: LetterKey[] = ROWS.flatMap((row, rowIndex) => {
  const keyW = 45;
  const keyH = 62;
  const gapX = 5;
  const gapY = 10;
  const rowWidth = row.length * keyW + (row.length - 1) * gapX;
  const startX = Math.floor((480 - rowWidth) / 2);
  const y = 474 + rowIndex * (keyH + gapY);
  return row.split("").map((letter, colIndex) => ({
    letter,
    x: startX + colIndex * (keyW + gapX),
    y,
    w: keyW,
    h: keyH,
  }));
});

function rng(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

export function dealWords(difficulty: Difficulty, seed: number, count = 5): WordEntry[] {
  const pool = WORD_BANK[difficulty].map((entry) => ({ ...entry }));
  const random = rng(seed);
  for (let i = pool.length - 1; i > 0; i -= 1) {
    const j = Math.floor(random() * (i + 1));
    const swap = pool[i];
    pool[i] = pool[j];
    pool[j] = swap;
  }
  return pool.slice(0, Math.min(count, pool.length));
}

function inside(rect: Rect, x: number, y: number): boolean {
  return x >= rect.x && y >= rect.y && x < rect.x + rect.w && y < rect.y + rect.h;
}

export type HangmanHit =
  | { kind: "difficulty"; difficulty: Difficulty }
  | { kind: "letter"; letter: string }
  | { kind: "hint" }
  | { kind: "pause" };

export function hitHangman(x: number, y: number): HangmanHit | null {
  if (inside(HINT_BOX, x, y)) return { kind: "hint" };
  if (inside(PAUSE_BOX, x, y)) return { kind: "pause" };
  const tab = HANGMAN_TABS.find((item) => inside(item, x, y));
  if (tab) return { kind: "difficulty", difficulty: tab.id };
  const key = HANGMAN_KEYS.find((item) => inside(item, x, y));
  if (key) return { kind: "letter", letter: key.letter };
  return null;
}

export function difficultyMeta(difficulty: Difficulty): DifficultyMeta {
  return DIFFICULTIES.find((item) => item.id === difficulty) ?? DIFFICULTIES[0];
}
