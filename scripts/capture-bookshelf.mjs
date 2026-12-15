/**
 * Seeds a local device-mode library and captures the immersive bookshelf.
 * Usage: node scripts/capture-bookshelf.mjs <out.png>
 */
import { chromium } from '@playwright/test';
import { mkdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';

const out = resolve(process.argv[2] || 'bookshelf-capture.png');
mkdirSync(dirname(out), { recursive: true });

const now = new Date().toISOString();
const shelf = (id, name, theme, order) => ({
  id, name, theme, order, createdAt: now, updatedAt: now,
});
const book = (id, title, author, pages, hue, status, shelfId, currentPage = 0) => ({
  id, title, author, pages, hue, status, shelfId, currentPage, tags: [],
  createdAt: now, updatedAt: now,
});

const shelves = {
  s1: shelf('s1', 'Fiction', 'literary', 0),
  s2: shelf('s2', 'History & classics', 'history', 1),
  s3: shelf('s3', 'Tech & founders', 'tech', 2),
};
const books = {
  b1: book('b1', 'Piranesi', 'Susanna Clarke', 245, 40, 'finished', 's1'),
  b2: book('b2', 'A Psalm for the Wild-Built', 'Becky Chambers', 160, 120, 'reading', 's1', 90),
  b3: book('b3', 'The Midnight Library', 'Matt Haig', 304, 210, 'want', 's1'),
  b4: book('b4', 'Circe', 'Madeline Miller', 393, 300, 'want', 's1'),
  b5: book('b5', 'Klara and the Sun', 'Kazuo Ishiguro', 303, 15, 'want', 's1'),
  b6: book('b6', 'Project Hail Mary', 'Andy Weir', 476, 88, 'want', 's1'),
  b7: book('b7', 'The Left Hand of Darkness', 'Ursula K. Le Guin', 304, 175, 'want', 's1'),
  b8: book('b8', 'Neuromancer', 'William Gibson', 271, 250, 'want', 's1'),
  b9: book('b9', 'SPQR', 'Mary Beard', 606, 33, 'want', 's2'),
  b10: book('b10', 'The Histories', 'Herodotus', 716, 66, 'want', 's2'),
  b11: book('b11', 'Meditations', 'Marcus Aurelius', 256, 99, 'finished', 's2'),
  b12: book('b12', 'The Innovators', 'Walter Isaacson', 560, 140, 'want', 's3'),
  b13: book('b13', 'Hackers', 'Steven Levy', 448, 200, 'reading', 's3', 120),
  b14: book('b14', 'Dealers of Lightning', 'Michael Hiltzik', 480, 10, 'want', 's3'),
  b15: book('b15', 'The Soul of a New Machine', 'Tracy Kidder', 293, 280, 'want', 's3'),
};

const payload = {
  state: {
    shelves, books, sessions: [], annotations: {},
    goal: { enabled: true, year: 2026, books: 24, pagesPerDay: 20 },
    importedCollections: [], atmosphere: true,
  },
  version: 2,
};

const browser = await chromium.launch({ headless: true });
const page = await browser.newPage({ viewport: { width: 1440, height: 1100 } });
await page.goto('http://localhost:5180/', { waitUntil: 'domcontentloaded' });
await page.evaluate(async (value) => {
  await new Promise((resolve, reject) => {
    const open = indexedDB.open('keyval-store');
    open.onupgradeneeded = () => open.result.createObjectStore('keyval');
    open.onerror = () => reject(open.error);
    open.onsuccess = () => {
      const tx = open.result.transaction('keyval', 'readwrite');
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
      tx.objectStore('keyval').put(JSON.stringify(value), 'kaizen:library');
    };
  });
}, payload);
await page.goto('http://localhost:5180/library', { waitUntil: 'networkidle' });
await page.waitForSelector('.world-shelf .spine', { timeout: 15000 });
await page.waitForTimeout(900);
await page.locator('.world-bookcase').first().screenshot({ path: out });
await browser.close();
console.log(`Wrote ${out}`);
