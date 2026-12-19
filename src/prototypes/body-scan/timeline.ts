import type { Voice } from './audio'
import { cues } from './data'

// 草稿起点（秒），参考各自的录音停顿。后续逐句听校时按列调整。
const starts: Record<Voice, readonly number[] & { length: typeof cues.length }> = {
  male: [
    0, 5.8, 22.7, 34.4, 43.4, 56.7, 62.2, 84.1, 96.5,
    116.2, 121.5, 138.5, 146, 151.7, 158.9, 168.9, 185.2,
    191.6, 198.8, 209.5, 215.8, 219.7, 228.8, 237.5, 243.5, 251.9,
  ],
  female: [
    0, 6.5, 17.8, 27.3, 37.1, 48.9, 53.9, 66.7, 86.8,
    103.1, 109.7, 131.5, 136.2, 139.7, 146.8, 160.4, 178.7,
    188.3, 198, 206, 214.6, 218, 223, 233.6, 242.8, 254.3,
  ],
}

export function captionAt(voice: Voice, time: number) {
  const next = starts[voice].findIndex(start => start > time)
  return cues[next < 0 ? cues.length - 1 : Math.max(0, next - 1)]
}
