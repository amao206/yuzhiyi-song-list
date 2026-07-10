import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { getSongDisplayData } from './songDisplay.mjs';

test('derives display data', () => assert.deepEqual(
  getSongDisplayData({
    song_translated_name: ' 翻译 ',
    date_list: '2024/2/3，2025/1/9',
    song_count: '2',
    BVID: ' BV1a，BV1b ',
  }),
  { translatedName: '翻译', lastDate: '2025-1-9 / 2', bvid: 'BV1a，BV1b' },
));

test('SongList has a mobile-card list', async () => {
  const source = await readFile(new URL('../components/SongList.component.jsx', import.meta.url), 'utf8');
  assert.match(source, /function MobileSongCard\(/);
  assert.match(source, /mobile-song-card/);
});

test('SongList maps the complete input list for mobile cards', async () => {
  const source = await readFile(new URL('../components/SongList.component.jsx', import.meta.url), 'utf8');
  assert.match(source, /mobile-song-list">\s*\{inputList\.map/);
});

test('SongList remeasures desktop rows after viewport changes', async () => {
  const source = await readFile(new URL('../components/SongList.component.jsx', import.meta.url), 'utf8');
  assert.match(source, /matchMedia\("\(min-width: 640px\)"\)/);
  assert.match(source, /new ResizeObserver/);
  assert.match(source, /!desktopQuery\.matches/);
});
