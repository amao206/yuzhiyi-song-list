# 移动端歌单卡片布局 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 在不改变桌面歌单表格的前提下，为小于 640px 的视口提供无整页横向滚动、完整可读且可操作的歌曲卡片列表。

**Architecture:** 提取无 React 依赖的歌曲展示数据工具，表格行与移动卡片共用同一份派生数据；`SongList` 基于同一份筛选结果并列渲染桌面虚拟表格与移动卡片，使用 `sm` 断点切换。

**Tech Stack:** Next.js 16、React 18、Tailwind CSS、Node.js 原生 `node:test`、Framer Motion。

## Global Constraints

- `sm`（640px）及以上显示桌面表格，小于 `sm` 显示移动卡片。
- 不新增依赖，不改变歌曲数据格式或桌面端交互。
- 备注完整换行；空字段不渲染；移动端不允许页面级横向滚动。
- Bilibili、播放、收藏继续走现有 `EffThis` 与 `toggle_favorite_song`。
- 不暂存或覆盖 `public/assets/images/theme/brisk.webm`。

---

### Task 1: 提取歌曲展示数据

**Files:**

- Create: `utils/songDisplay.mjs`
- Create: `utils/songDisplay.test.mjs`
- Modify: `components/SongList.component.jsx`

**Interfaces:** Produces `getSongDisplayData(songInfo) -> { translatedName, lastDate, bvid }`; the existing table imports it.

- [ ] **Step 1: 写入失败的测试**

```js
import test from 'node:test';
import assert from 'node:assert/strict';
import { getSongDisplayData } from './songDisplay.mjs';
test('derives display data', () => assert.deepEqual(
  getSongDisplayData({ song_translated_name: ' 翻译 ', date_list: '2024/2/3，2025/1/9', song_count: '2', BVID: ' BV1a，BV1b ' }),
  { translatedName: '翻译', lastDate: '2025-1-9 / 2', bvid: 'BV1a，BV1b' },
));
```

- [ ] **Step 2: 确认测试失败** — Run `node --test utils/songDisplay.test.mjs`; expected: module-not-found failure.

- [ ] **Step 3: 实现工具**

```js
export function getSongDisplayData(songInfo = {}) {
  const translatedName = typeof songInfo.song_translated_name === 'string' ? songInfo.song_translated_name.trim() : '';
  const bvid = typeof songInfo.BVID === 'string' ? songInfo.BVID.trim() : '';
  const dates = typeof songInfo.date_list === 'string' ? songInfo.date_list.split(/，/g).map(Date.parse).filter(Number.isFinite).sort((a, b) => a - b) : [];
  const latest = dates.at(-1);
  const lastDate = latest ? `${new Date(latest).getFullYear()}-${new Date(latest).getMonth() + 1}-${new Date(latest).getDate()} / ${songInfo.song_count ?? ''}` : '';
  return { translatedName, lastDate, bvid };
}
```

Import it into `SongList.component.jsx` and replace local derivation of translation, latest date and BVID with `const display = getSongDisplayData(songInfo)`, retaining all existing table output.

- [ ] **Step 4: 验证并提交** — Run `node --test utils/songDisplay.test.mjs; .\\node_modules\\.bin\\eslint.CMD components/SongList.component.jsx utils/songDisplay.mjs utils/songDisplay.test.mjs`; expected: tests PASS and no ESLint errors. The legacy `npm run lint` invokes removed `next lint` in Next.js 16 and must not be used. Commit with `git add utils/songDisplay.mjs utils/songDisplay.test.mjs components/SongList.component.jsx` then `git commit -m "refactor(song-list): share song display data"`.

### Task 2: 添加移动卡片和双布局

**Files:**

- Modify: `components/SongList.component.jsx`
- Modify: `styles/Home.module.css`
- Modify: `styles/globals.css`
- Modify: `utils/songDisplay.test.mjs`

**Interfaces:** Produces `MobileSongCard({ songInfo, songIdx, display, artworkUrl, EffThis })`, consuming Task 1's helper and the existing `CompactButtonList`.

- [ ] **Step 1: 添加失败的结构测试**

```js
import { readFile } from 'node:fs/promises';
test('SongList has a mobile-card list', async () => {
  const source = await readFile(new URL('../components/SongList.component.jsx', import.meta.url), 'utf8');
  assert.match(source, /function MobileSongCard\(/);
  assert.match(source, /mobile-song-card/);
});
```

- [ ] **Step 2: 确认测试失败** — Run `node --test utils/songDisplay.test.mjs`; expected: missing `MobileSongCard` assertion.

- [ ] **Step 3: 实现组件、卡片和样式**

At module scope, define `MobileSongCard` with the root `<article className="mobile-song-card sm:hidden" aria-label={`${songInfo.song_name} 歌曲信息`}>`. Render the existing artwork with its fallback, a copyable song-name button, optional translated name, and this metadata list: `[['原唱', songInfo.artist], ['语言', songInfo.language], ['最近', display.lastDate]].filter(([, value]) => typeof value === 'string' && value.trim())`. Map that list to `<dt>/<dd>`, render remarks only if present, and put `CompactButtonList` in an element with class `mobile-song-card__actions`, passing `songInfo`, `songIdx`, `display.bvid`, `EffThis`.

Extract `getArtworkUrl(songInfo)` from the table's existing BVID-to-artwork code so cards and rows share the static-export fallback. Before the table render `<div className="sm:hidden mobile-song-list">{visibleData.map(...)}</div>` and add `hidden sm:table` to the table. Add these CSS rules: `.mobile-song-list { display:grid; gap:.75rem; padding:0 .75rem 1rem; }`, `.mobile-song-card { border:1px solid rgb(0 0 0 / 15%); border-radius:.75rem; background:rgb(255 255 255 / .55); padding:.75rem; }`, `.mobile-song-card__head { display:flex; gap:.75rem; align-items:center; min-width:0; }`, `.mobile-song-card__title { min-width:0; flex:1; overflow-wrap:anywhere; }`, `.mobile-song-card__meta { display:grid; grid-template-columns:auto minmax(0,1fr); gap:.35rem .75rem; }`, `.mobile-song-card__meta dd, .mobile-song-card__remarks { overflow-wrap:anywhere; }`, `.mobile-song-card__actions { min-width:40px; min-height:40px; display:flex; align-items:center; }`.

Replace `min-width: min-content` with `min-width: 0` in `.main-section`, `.main`, `.songListMarco`, then add `overflow-x: hidden` to `html, body`.

- [ ] **Step 4: 验证并提交** — Run `node --test utils/songDisplay.test.mjs; .\\node_modules\\.bin\\eslint.CMD components/SongList.component.jsx utils/songDisplay.mjs utils/songDisplay.test.mjs; npm.cmd run buildssg`; expected: all PASS and static export completes. Commit only the four task files with message `feat(song-list): add mobile card layout`.

### Task 3: 窄屏视觉与交互验收

**Files:** Modify `components/SongList.component.jsx` and `styles/Home.module.css` only if this verification identifies a defect.

- [ ] **Step 1: 检查所有目标宽度** — Run `npm run dev`, inspect 320px, 375px, 390px, 768px and 1280px. At 320px inspect a long name/long remark and a no-record item; at 768px and 1280px confirm the table is visible. At each width evaluate `document.documentElement.scrollWidth <= window.innerWidth`.

- [ ] **Step 2: 检查移动操作** — At 375px use search, language filter, sort, favorites, random, copy song name, Bilibili and play; action taps must not fire the song-copy handler.

- [ ] **Step 3: 最终验证** — Run `node --test utils/songDisplay.test.mjs; .\\node_modules\\.bin\\eslint.CMD components/SongList.component.jsx utils/songDisplay.mjs utils/songDisplay.test.mjs; npm.cmd run buildssg; git diff --check; git status --short`; expected: all checks pass and `brisk.webm` is absent from task changes. If source code needed correction, commit only those files with message `fix(song-list): polish mobile card layout`.

## Plan Self-Review

- Spec coverage: Task 1 provides shared derived data; Task 2 covers the dual layout, metadata, full remarks, actions, and width constraints; Task 3 verifies required widths and interactions.
- Placeholder scan: no `TODO`, `TBD`, or unspecified validation remains; direct ESLint verification replaces the obsolete `next lint` script.
- Interface consistency: every consumer uses the helper's `translatedName`, `lastDate`, and `bvid` fields; the helper and its Node test are `.mjs` so the project's CommonJS package mode remains unchanged.
