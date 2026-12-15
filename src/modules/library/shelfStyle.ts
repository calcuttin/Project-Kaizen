import type { Book } from './store';

export type ShelfArrangement = 'added' | 'title' | 'author' | 'height' | 'color' | 'progress';
export type ShelfPose = 'neat' | 'lived-in' | 'casual';
export type ShelfWear = 'pristine' | 'gentle' | 'loved';
export type ShelfSpacing = 'tight' | 'cozy' | 'airy';

export type ShelfStyleSettings = {
  arrangement: ShelfArrangement;
  pose: ShelfPose;
  wear: ShelfWear;
  spacing: ShelfSpacing;
};

export const DEFAULT_SHELF_STYLE: ShelfStyleSettings = {
  arrangement: 'added',
  pose: 'lived-in',
  wear: 'gentle',
  spacing: 'cozy',
};

export const SHELF_ARRANGEMENTS: { id: ShelfArrangement; name: string; detail: string }[] = [
  { id: 'added', name: 'As added', detail: 'Keep the order you shelved them' },
  { id: 'title', name: 'Title', detail: 'A–Z by title' },
  { id: 'author', name: 'Author', detail: 'A–Z by author' },
  { id: 'height', name: 'Height', detail: 'Short to tall, like a tidy row' },
  { id: 'color', name: 'Color', detail: 'Sort by spine hue' },
  { id: 'progress', name: 'Progress', detail: 'Reading first, then unfinished' },
];

export const SHELF_POSES: { id: ShelfPose; name: string; detail: string }[] = [
  { id: 'neat', name: 'Neat', detail: 'Upright and even' },
  { id: 'lived-in', name: 'Lived-in', detail: 'A few leans, soft tilt' },
  { id: 'casual', name: 'Casual', detail: 'More leans, a looser shelf' },
];

export const SHELF_WEARS: { id: ShelfWear; name: string; detail: string }[] = [
  { id: 'pristine', name: 'Pristine', detail: 'Fresh bindings' },
  { id: 'gentle', name: 'Gentle wear', detail: 'Soft aging' },
  { id: 'loved', name: 'Well-loved', detail: 'Scuffs and memory' },
];

export const SHELF_SPACINGS: { id: ShelfSpacing; name: string; detail: string }[] = [
  { id: 'tight', name: 'Tight', detail: 'Packed edge to edge' },
  { id: 'cozy', name: 'Cozy', detail: 'A natural gap' },
  { id: 'airy', name: 'Airy', detail: 'Room to breathe' },
];

const ARRANGEMENTS = new Set(SHELF_ARRANGEMENTS.map((item) => item.id));
const POSES = new Set(SHELF_POSES.map((item) => item.id));
const WEARS = new Set(SHELF_WEARS.map((item) => item.id));
const SPACINGS = new Set(SHELF_SPACINGS.map((item) => item.id));

export function shelfStyleSettings(value?: Partial<ShelfStyleSettings>): ShelfStyleSettings {
  return {
    arrangement: ARRANGEMENTS.has(value?.arrangement as ShelfArrangement) ? value!.arrangement! : DEFAULT_SHELF_STYLE.arrangement,
    pose: POSES.has(value?.pose as ShelfPose) ? value!.pose! : DEFAULT_SHELF_STYLE.pose,
    wear: WEARS.has(value?.wear as ShelfWear) ? value!.wear! : DEFAULT_SHELF_STYLE.wear,
    spacing: SPACINGS.has(value?.spacing as ShelfSpacing) ? value!.spacing! : DEFAULT_SHELF_STYLE.spacing,
  };
}

/** Lean modulus — higher means fewer leans. */
export function leanModulus(pose: ShelfPose): number {
  if (pose === 'neat') return 0;
  return pose === 'casual' ? 5 : 11;
}

export function tiltScale(pose: ShelfPose): number {
  if (pose === 'neat') return 0;
  return pose === 'casual' ? 0.45 : 0.2;
}

export function wearScale(wear: ShelfWear): number {
  if (wear === 'pristine') return 0.18;
  return wear === 'loved' ? 1.15 : 0.7;
}

export function arrangeBooks(books: Book[], arrangement: ShelfArrangement): Book[] {
  const list = [...books];
  const byTitle = (a: Book, b: Book) => a.title.localeCompare(b.title) || a.author.localeCompare(b.author);
  switch (arrangement) {
    case 'title':
      return list.sort(byTitle);
    case 'author':
      return list.sort((a, b) => a.author.localeCompare(b.author) || a.title.localeCompare(b.title));
    case 'height':
      return list.sort((a, b) => (a.pages - b.pages) || byTitle(a, b));
    case 'color':
      return list.sort((a, b) => (a.hue - b.hue) || byTitle(a, b));
    case 'progress': {
      const rank = (book: Book) => (book.status === 'reading' ? 0 : book.status === 'paused' ? 1 : book.status === 'want' ? 2 : 3);
      return list.sort((a, b) => rank(a) - rank(b) || byTitle(a, b));
    }
    default:
      return list.sort((a, b) => a.createdAt.localeCompare(b.createdAt));
  }
}
