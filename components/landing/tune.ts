import { WHITE_KEYS } from '@/lib/piano'

export interface TuneNote {
  step: number // Which white key, counting up from middle C
  solfa: string
  beats: number
  x: number // Where it sits on its line of sheet music
}

const X_IN_LINE = [100, 158, 216, 274, 370, 428, 486, 544]

// The opening of Beethoven's "Ode to Joy"
export const TUNE: TuneNote[] = [
  [2, 1], [2, 1], [3, 1], [4, 1],
  [4, 1], [3, 1], [2, 1], [1, 1],
  [0, 1], [0, 1], [1, 1], [2, 1],
  [2, 1.5], [1, 0.5], [1, 2],
].map(([step, beats], i) => ({
  step,
  beats,
  solfa: WHITE_KEYS[step].solfa,
  // The last bar has three notes, so they are spread by how long they last
  x: i < 12 ? X_IN_LINE[i % 8] : [374, 466, 520][i - 12],
}))
