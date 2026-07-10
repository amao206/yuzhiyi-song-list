export function getSongDisplayData(songInfo = {}) {
  const translatedName = typeof songInfo.song_translated_name === 'string'
    ? songInfo.song_translated_name.trim()
    : '';
  const bvid = typeof songInfo.BVID === 'string' ? songInfo.BVID.trim() : '';
  const dates = typeof songInfo.date_list === 'string'
    ? songInfo.date_list.split(/，/g).map(Date.parse).filter(Number.isFinite).sort((a, b) => a - b)
    : [];
  const latest = dates.at(-1);
  const lastDate = latest
    ? `${new Date(latest).getFullYear()}-${new Date(latest).getMonth() + 1}-${new Date(latest).getDate()} / ${songInfo.song_count ?? ''}`
    : '';

  return { translatedName, lastDate, bvid };
}
