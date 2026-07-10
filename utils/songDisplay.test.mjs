import test from 'node:test';
import assert from 'node:assert/strict';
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
