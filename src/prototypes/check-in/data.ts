export const groups=[
['难受','担心 烦躁 害怕 焦虑 愤怒','245,145,133','#ffb3aa','#513735'],
['低落','难过 疲惫 孤独 失落 无力','144,200,240','#abcee9','#334558'],
['愉快','开心 兴奋 期待 满足 感动','244,215,131','#d7db8b','#515146'],
['平和','放松 安心 自在 踏实 舒适','149,220,168','#8fcb8e','#465146'],
['其他','','172,166,181','#D1CAD9','#38343F'],
['自定义','','215,204,186','#E3D9C8','#403A32']]

export const wordPalettes=[
 [[238,159,146],[246,147,129],[235,134,140],[247,154,138],[238,125,117]],
 [[134,185,226],[155,192,224],[138,192,236],[158,207,236],[133,181,215]],
 [[249,224,139],[248,202,111],[241,220,154],[235,209,126],[248,215,151]],
 [[153,224,180],[138,211,164],[164,224,160],[139,204,155],[173,226,184]]
];

export const orbInk=['#783F3B','#34566A','#705B2A','#365F46','#343434','#66584a'];
export const slotDefs=[['上午','05:00–10:59'],['中午','11:00–13:59'],['下午','14:00–17:59'],['晚上','18:00–次日04:59']];
export const dimensions=[['energy','能量指数','能量很低','能量充足'],['mood','心情指数','很低落','很好']];
export const extras = ['说不清','心情复杂']

export function category(word: string) {
  const i = groups.slice(0,4).findIndex(([name, words]) => name === word || words.split(' ').includes(word))
  return i >= 0 ? i : extras.includes(word) ? 4 : 5
}

export function rgb(word: string) {
  const i = category(word)
  const j = groups[i][1].split(' ').indexOf(word)
  return wordPalettes[i]?.[j]?.join(',') ?? groups[i][2]
}

export type Scores = (number | null)[]
export type Entry = { scores: Scores, words: string[], slot: number, manual: boolean, createdAt: string }
