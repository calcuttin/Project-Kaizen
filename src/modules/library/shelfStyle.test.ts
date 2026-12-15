import 'fake-indexeddb/auto';
import { describe, expect, it } from 'vitest';
import { arrangeBooks, DEFAULT_SHELF_STYLE, leanModulus, shelfStyleSettings, tiltScale, wearScale } from './shelfStyle';
import { spineLean, spineTilt, spineWear } from './themes';
import { useLibrary, type Book } from './store';
import { exportAll, importAll } from '@/core/store';

const book = (partial: Partial<Book> & Pick<Book, 'title' | 'author' | 'hue' | 'pages'>): Book => ({
  id: partial.id ?? 'b1',
  createdAt: partial.createdAt ?? '2026-01-01T00:00:00.000Z',
  updatedAt: partial.updatedAt ?? '2026-01-01T00:00:00.000Z',
  status: partial.status ?? 'want',
  currentPage: partial.currentPage ?? 0,
  tags: [],
  ...partial,
});

describe('shelf style preferences', () => {
  it('normalizes invalid values to defaults', () => {
    expect(shelfStyleSettings()).toEqual(DEFAULT_SHELF_STYLE);
    expect(shelfStyleSettings({ arrangement: 'nope' as never, pose: 'messy' as never }).arrangement).toBe('added');
    expect(shelfStyleSettings({ pose: 'casual', wear: 'loved', spacing: 'airy' })).toEqual({
      arrangement: 'added', pose: 'casual', wear: 'loved', spacing: 'airy',
    });
  });

  it('arranges books by the selected order', () => {
    const books = [
      book({ id: '1', title: 'Zebra', author: 'Able', hue: 10, pages: 100, createdAt: '2026-01-03T00:00:00.000Z', status: 'want' }),
      book({ id: '2', title: 'Apple', author: 'Zed', hue: 200, pages: 500, createdAt: '2026-01-01T00:00:00.000Z', status: 'reading', currentPage: 40 }),
      book({ id: '3', title: 'Mango', author: 'Bee', hue: 90, pages: 250, createdAt: '2026-01-02T00:00:00.000Z', status: 'finished' }),
    ];
    expect(arrangeBooks(books, 'title').map((item) => item.title)).toEqual(['Apple', 'Mango', 'Zebra']);
    expect(arrangeBooks(books, 'author').map((item) => item.author)).toEqual(['Able', 'Bee', 'Zed']);
    expect(arrangeBooks(books, 'height').map((item) => item.pages)).toEqual([100, 250, 500]);
    expect(arrangeBooks(books, 'color').map((item) => item.hue)).toEqual([10, 90, 200]);
    expect(arrangeBooks(books, 'progress').map((item) => item.status)).toEqual(['reading', 'want', 'finished']);
    expect(arrangeBooks(books, 'added').map((item) => item.id)).toEqual(['2', '3', '1']);
  });

  it('scales lean, tilt, and wear from pose and wear presets', () => {
    expect(leanModulus('neat')).toBe(0);
    expect(leanModulus('casual')).toBe(5);
    expect(tiltScale('neat')).toBe(0);
    expect(wearScale('pristine')).toBeLessThan(wearScale('loved'));
    const sample = book({ title: 'Quiet', author: 'A', hue: 12, pages: 300 });
    expect(spineLean(sample, 0, 'neat')).toBe(false);
    expect(spineTilt(sample, 1, 'neat')).toBe(0);
    expect(spineWear(sample, 'pristine')).toBeLessThan(spineWear(sample, 'loved'));
  });

  it('round-trips shelf style through backup', () => {
    const shelf = useLibrary.getState().addShelf('Styled shelf', 'literary');
    const style = { arrangement: 'author' as const, pose: 'casual' as const, wear: 'loved' as const, spacing: 'airy' as const };
    useLibrary.getState().setShelfStyle(shelf.id, style);
    const backup = JSON.parse(JSON.stringify(exportAll()));
    useLibrary.getState().setShelfStyle(shelf.id, undefined);
    importAll(backup);
    expect(useLibrary.getState().shelves[shelf.id].style).toEqual(style);
    const invalid = JSON.parse(JSON.stringify(backup));
    invalid.stores.library.shelves[shelf.id].style.pose = 'sloppy';
    expect(() => importAll(invalid)).toThrow('Invalid backup');
  });
});
