import { describe, expect, it } from 'vitest';
import { SHELF_THEMES, spineLean, spineStyle, spineTilt, spineVariant, spineWear } from './themes';
import type { Book } from './store';

const book = (partial: Partial<Book> & Pick<Book, 'title' | 'author' | 'hue' | 'pages'>): Book => ({
  id: 'b1',
  createdAt: '2026-01-01T00:00:00.000Z',
  updatedAt: '2026-01-01T00:00:00.000Z',
  status: 'want',
  currentPage: 0,
  tags: [],
  ...partial,
});

describe('spine realism helpers', () => {
  it('varies height and width from page count and hue', () => {
    const short = spineStyle(book({ title: 'A', author: 'A', hue: 10, pages: 120 }), SHELF_THEMES.literary, 0);
    const long = spineStyle(book({ title: 'A', author: 'A', hue: 10, pages: 900 }), SHELF_THEMES.literary, 0);
    expect(Number(short.width)).toBeLessThan(Number(long.width));
    expect(Number(short.height)).toBeGreaterThanOrEqual(148);
    expect(Number(long.height)).toBeLessThanOrEqual(200);
  });

  it('exposes tilt, wear, and depth CSS variables', () => {
    const style = spineStyle(book({ title: 'Piranesi', author: 'Clarke', hue: 40, pages: 245 }), SHELF_THEMES.fantasy, 2);
    expect(String(style['--spine-tilt' as keyof typeof style])).toMatch(/deg$/);
    expect(Number(style['--spine-wear' as keyof typeof style])).toBeGreaterThanOrEqual(0);
    expect(Number(style['--spine-wear' as keyof typeof style])).toBeLessThanOrEqual(1);
    expect(Number(style['--spine-depth' as keyof typeof style])).toBeGreaterThan(0);
  });

  it('leans only a sparse deterministic set of non-reading books', () => {
    const samples = Array.from({ length: 40 }, (_, i) => book({ title: `T${i}`, author: 'A', hue: i * 9, pages: 200 + i * 17, status: 'want' }));
    const leans = samples.filter((b, i) => spineLean(b, i, 'lived-in'));
    expect(leans.length).toBeGreaterThan(0);
    expect(leans.length).toBeLessThan(12);
    expect(spineLean(book({ title: 'Now', author: 'A', hue: 12, pages: 300, status: 'reading' }), 0)).toBe(false);
    expect(samples.every((b, i) => !spineLean(b, i, 'neat'))).toBe(true);
  });

  it('keeps reading books upright in tilt helper and zeros lean tilt', () => {
    expect(spineTilt(book({ title: 'Now', author: 'A', hue: 12, pages: 300, status: 'reading' }), 0)).toBe(0);
    const upright = book({ title: 'Quiet', author: 'A', hue: 3, pages: 210, status: 'want' });
    if (!spineLean(upright, 1, 'lived-in')) expect(Math.abs(spineTilt(upright, 1, 'lived-in'))).toBeLessThanOrEqual(1.6);
  });

  it('keeps wear and variant deterministic', () => {
    const a = book({ title: 'Same', author: 'Author', hue: 77, pages: 400 });
    expect(spineWear(a)).toBe(spineWear(a));
    expect(spineVariant(a)).toBe(spineVariant({ ...a }));
  });
});
