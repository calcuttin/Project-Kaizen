import type { Book } from './store';
import type { CabinetLighting } from './cabinet';

export type ShelfArrangement = 'added' | 'title' | 'author' | 'height' | 'color' | 'progress';
export type ShelfPose = 'neat' | 'lived-in' | 'casual';
export type ShelfWear = 'pristine' | 'gentle' | 'loved';
export type ShelfSpacing = 'tight' | 'cozy' | 'airy';
export type ShelfWood = 'theme' | 'oak' | 'walnut' | 'painted';
export type ShelfBookends = 'auto' | 'always' | 'never';
export type ShelfStacks = 'off' | 'sparse' | 'some';

export type ShelfStyleSettings = {
  arrangement: ShelfArrangement;
  pose: ShelfPose;
  wear: ShelfWear;
  spacing: ShelfSpacing;
  wood: ShelfWood;
  bookends: ShelfBookends;
  stacks: ShelfStacks;
  /** Manual spine order when arrangement is `added`. */
  order?: string[];
};

export const DEFAULT_SHELF_STYLE: ShelfStyleSettings = {
  arrangement: 'added',
  pose: 'lived-in',
  wear: 'gentle',
  spacing: 'cozy',
  wood: 'theme',
  bookends: 'auto',
  stacks: 'sparse',
};

export const SHELF_ARRANGEMENTS: { id: ShelfArrangement; name: string; detail: string }[] = [
  { id: 'added', name: 'As added', detail: 'Keep the order you shelved them — drag to rearrange' },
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

export const SHELF_WOODS: { id: ShelfWood; name: string; detail: string }[] = [
  { id: 'theme', name: 'Match theme', detail: 'Use the environment plank' },
  { id: 'oak', name: 'Oak', detail: 'Warm honey grain' },
  { id: 'walnut', name: 'Walnut', detail: 'Deep brown timber' },
  { id: 'painted', name: 'Painted', detail: 'Soft chalk finish' },
];

export const SHELF_BOOKENDS: { id: ShelfBookends; name: string; detail: string }[] = [
  { id: 'auto', name: 'Auto', detail: 'Appear when the row feels open' },
  { id: 'always', name: 'Always', detail: 'Bookends at both ends' },
  { id: 'never', name: 'None', detail: 'No bookends' },
];

export const SHELF_STACKS: { id: ShelfStacks; name: string; detail: string }[] = [
  { id: 'off', name: 'Upright only', detail: 'Every book stands' },
  { id: 'sparse', name: 'Sparse stacks', detail: 'A few books lie flat' },
  { id: 'some', name: 'More stacks', detail: 'A lived-in pile or two' },
];

export type ShelfStylePreset = {
  id: string;
  name: string;
  detail: string;
  style: Partial<ShelfStyleSettings>;
  lighting?: CabinetLighting;
};

export const SHELF_PRESETS: ShelfStylePreset[] = [
  {
    id: 'tidy',
    name: 'Library tidy',
    detail: 'Neat · pristine · tight',
    style: { pose: 'neat', wear: 'pristine', spacing: 'tight', bookends: 'always', stacks: 'off', wood: 'oak' },
    lighting: 'warm',
  },
  {
    id: 'bookstore',
    name: 'Used bookstore',
    detail: 'Casual · well-loved · cozy',
    style: { pose: 'casual', wear: 'loved', spacing: 'cozy', bookends: 'auto', stacks: 'some', wood: 'walnut' },
    lighting: 'warm',
  },
  {
    id: 'midnight',
    name: 'Midnight study',
    detail: 'Lived-in · gentle · airy · moonlight',
    style: { pose: 'lived-in', wear: 'gentle', spacing: 'airy', bookends: 'always', stacks: 'sparse', wood: 'painted' },
    lighting: 'moonlight',
  },
];

const ARRANGEMENTS = new Set(SHELF_ARRANGEMENTS.map((item) => item.id));
const POSES = new Set(SHELF_POSES.map((item) => item.id));
const WEARS = new Set(SHELF_WEARS.map((item) => item.id));
const SPACINGS = new Set(SHELF_SPACINGS.map((item) => item.id));
const WOODS = new Set(SHELF_WOODS.map((item) => item.id));
const BOOKENDS = new Set(SHELF_BOOKENDS.map((item) => item.id));
const STACKS = new Set(SHELF_STACKS.map((item) => item.id));

export function shelfStyleSettings(value?: Partial<ShelfStyleSettings>): ShelfStyleSettings {
  const order = Array.isArray(value?.order) ? value!.order!.filter((id): id is string => typeof id === 'string') : undefined;
  return {
    arrangement: ARRANGEMENTS.has(value?.arrangement as ShelfArrangement) ? value!.arrangement! : DEFAULT_SHELF_STYLE.arrangement,
    pose: POSES.has(value?.pose as ShelfPose) ? value!.pose! : DEFAULT_SHELF_STYLE.pose,
    wear: WEARS.has(value?.wear as ShelfWear) ? value!.wear! : DEFAULT_SHELF_STYLE.wear,
    spacing: SPACINGS.has(value?.spacing as ShelfSpacing) ? value!.spacing! : DEFAULT_SHELF_STYLE.spacing,
    wood: WOODS.has(value?.wood as ShelfWood) ? value!.wood! : DEFAULT_SHELF_STYLE.wood,
    bookends: BOOKENDS.has(value?.bookends as ShelfBookends) ? value!.bookends! : DEFAULT_SHELF_STYLE.bookends,
    stacks: STACKS.has(value?.stacks as ShelfStacks) ? value!.stacks! : DEFAULT_SHELF_STYLE.stacks,
    ...(order?.length ? { order } : {}),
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

export function showBookends(style: ShelfStyleSettings): boolean {
  if (style.bookends === 'always') return true;
  if (style.bookends === 'never') return false;
  return style.spacing === 'airy' || style.pose === 'casual' || style.stacks !== 'off';
}

/** Whether this book should lie flat in a stack. Pose=neat never stacks. */
export function spineStacked(book: Book, index: number, stacks: ShelfStacks, pose: ShelfPose): boolean {
  if (stacks === 'off' || pose === 'neat' || book.status === 'reading') return false;
  const modulus = stacks === 'some' ? 7 : 13;
  return (book.hue + book.pages + index * 5 + book.title.length) % modulus === 0;
}

export function arrangeBooks(books: Book[], arrangement: ShelfArrangement, order?: string[]): Book[] {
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
    default: {
      if (order?.length) {
        const rank = new Map(order.map((id, index) => [id, index]));
        return list.sort((a, b) => (rank.get(a.id) ?? Number.MAX_SAFE_INTEGER) - (rank.get(b.id) ?? Number.MAX_SAFE_INTEGER) || a.createdAt.localeCompare(b.createdAt));
      }
      return list.sort((a, b) => a.createdAt.localeCompare(b.createdAt));
    }
  }
}

export function reorderBookIds(ids: string[], fromId: string, toId: string): string[] {
  if (fromId === toId) return ids;
  const next = [...ids];
  const from = next.indexOf(fromId);
  const to = next.indexOf(toId);
  if (from < 0 || to < 0) return ids;
  next.splice(from, 1);
  next.splice(to, 0, fromId);
  return next;
}
