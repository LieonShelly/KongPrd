export const narration = {
  male: { src: '/prototypes/body-scan/audio/narration/male.mp3', duration: 262.166 },
  female: { src: '/prototypes/body-scan/audio/narration/female.mp3', duration: 268.01 },
}
export type Voice = keyof typeof narration

export const background = {
  src: '/prototypes/body-scan/audio/background/ambient.mp3',
  volume: 0.65,
}
