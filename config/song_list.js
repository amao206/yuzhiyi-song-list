import music_list from '../public/music_list.json'

const generate_available_alphabets = () => {
  let flags = {};
  return music_list
    .map(x => x.initial)
    .filter(y => y.length === 1 && !flags[y] && (flags[y] = 1))
    .sort() // sorted by default
};

export const song_list = music_list
export const hasSongDates = song_list.some(song => song.date_list?.trim())
export const hasSongCounts = song_list.some(song => Number(song.song_count) > 0)
export const songLanguages = [...new Set(song_list.map(song => song.language).filter(Boolean))]
export const songSortOptions = {
  default: '默认歌曲排序',
  ...(hasSongDates && { not_recently: '最近没唱过？', recently: '最近有唱过？' }),
  ...(hasSongCounts && { infrequently: '唱得比较少？', frequently: '唱得比较多？' }),
}
export const available_alphabets = generate_available_alphabets()
