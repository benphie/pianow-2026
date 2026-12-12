import { TUNE, TuneNote } from './tune'

const LINE_GAP = 16
const BOTTOM_LINE = 98

// Treble clef from Noto Music (SIL Open Font License). Its zero line is the bottom line of the staff.
const CLEF =
  'M314 801Q300 854 291 906Q282 958 282 1012Q282 1059 289 1101Q295 1142 307 1177Q320 1217 341 1253Q362 1288 386 1311Q409 1334 427 1334Q451 1334 493 1249Q514 1206 524 1156Q534 1106 534 1049Q534 978 515 908Q496 837 460 775Q423 713 372 666L407 498Q422 500 432 501Q442 502 447 502Q508 502 556 468Q604 433 633 377Q661 321 661 254Q661 177 622 116Q582 54 503 25Q508 8 532 -117Q538 -147 541 -165Q544 -182 545 -195Q546 -208 546 -225Q546 -275 522 -315Q497 -354 456 -376Q414 -398 363 -398Q311 -398 271 -379Q231 -359 208 -325Q185 -290 185 -245Q185 -197 212 -165Q238 -133 287 -133Q329 -133 356 -164Q382 -194 382 -236Q382 -272 357 -299Q332 -326 292 -326L282 -326Q308 -365 364 -365Q433 -365 472 -320Q511 -275 511 -205Q511 -188 507 -160Q503 -131 493 -91Q483 -51 478 -25Q472 1 470 12Q436 2 390 2Q304 2 222 52Q142 102 96 184Q50 266 50 361Q50 451 91 530Q132 609 193 675Q253 741 314 801ZM341 826Q364 838 390 871Q416 903 440 945Q464 987 479 1030Q494 1072 494 1106Q494 1142 483 1163Q472 1184 445 1184Q421 1184 399 1162Q376 1140 359 1104Q341 1067 331 1022Q321 977 321 930Q321 898 328 872Q334 846 341 826ZM398 379Q371 373 347 354Q323 334 309 307Q294 279 294 248Q294 223 307 197Q320 170 339 154Q352 142 365 136Q380 129 380 123Q380 120 370 117Q332 126 302 151Q271 176 254 212Q236 247 236 287Q236 330 254 370Q271 410 303 442Q334 474 374 490L345 641Q229 547 175 457Q120 366 120 277Q120 212 154 156Q188 100 247 66Q306 31 380 31Q400 31 421 35Q441 39 464 45ZM495 55Q593 97 593 227Q593 270 571 306Q549 341 512 362Q475 383 429 383Z'

type NoteState = 'played' | 'next' | 'waiting'

const COLOR: Record<NoteState, string> = {
  played: 'text-gold-400',
  next: 'text-white',
  waiting: 'text-purple-400',
}

function Note({ note, x, state }: { note: TuneNote; x: number; state: NoteState }) {
  // Middle C hangs one line below the staff; each step up is half a gap
  const y = BOTTOM_LINE + LINE_GAP - note.step * (LINE_GAP / 2)
  return (
    <g className={`${COLOR[state]} transition-colors duration-200`}>
      {note.step === 0 && <line x1={x - 17} x2={x + 17} y1={y} y2={y} stroke="currentColor" strokeWidth={1.5} />}
      <ellipse
        cx={x}
        cy={y}
        rx={9.5}
        ry={6.8}
        transform={`rotate(-20 ${x} ${y})`}
        fill={note.beats === 2 ? 'none' : 'currentColor'}
        stroke="currentColor"
        strokeWidth={note.beats === 2 ? 2.5 : 1}
      />
      <line x1={x + 8.8} x2={x + 8.8} y1={y - 3} y2={y - 52} stroke="currentColor" strokeWidth={2} />
      {note.beats === 1.5 && <circle cx={x + 19} cy={y - 4} r={2.6} fill="currentColor" />}
      {note.beats === 0.5 && (
        <path
          d={`M${x + 8.8} ${y - 52}c2 13 15 15 11 33c0-11-5-15-11-18z`}
          fill="currentColor"
          stroke="currentColor"
        />
      )}
      <text x={x} y={154} textAnchor="middle" fontSize={19} fontWeight={600} fill="currentColor">
        {note.solfa}
      </text>
    </g>
  )
}

// Two bars of the tune. `position` is how many notes have been played so far.
function Line({ first, last, position }: { first: number; last: number; position: number }) {
  const notes = TUNE.slice(first, last)
  return (
    <svg viewBox="0 0 600 162" className="w-full" aria-hidden="true">
      <g className="text-purple-600" stroke="currentColor" strokeWidth={1.25}>
        {[0, 1, 2, 3, 4].map(line => (
          <line key={line} x1={0} x2={598} y1={BOTTOM_LINE - line * LINE_GAP} y2={BOTTOM_LINE - line * LINE_GAP} />
        ))}
        <line x1={322} x2={322} y1={BOTTOM_LINE - 4 * LINE_GAP} y2={BOTTOM_LINE} />
        <line x1={597} x2={597} y1={BOTTOM_LINE - 4 * LINE_GAP} y2={BOTTOM_LINE} strokeWidth={last === TUNE.length ? 4 : 1.25} />
        {last === TUNE.length && <line x1={590} x2={590} y1={BOTTOM_LINE - 4 * LINE_GAP} y2={BOTTOM_LINE} />}
      </g>
      <path
        d={CLEF}
        transform={`translate(8 ${BOTTOM_LINE}) scale(${LINE_GAP / 250} ${-LINE_GAP / 250})`}
        className="fill-purple-300"
      />
      {notes.map((note, i) => {
        const index = first + i
        const state = index < position ? 'played' : index === position ? 'next' : 'waiting'
        return <Note key={index} note={note} x={note.x} state={state} />
      })}
    </svg>
  )
}

export function SheetMusic({ position }: { position: number }) {
  return (
    <div className="grid gap-x-10 lg:grid-cols-2">
      <Line first={0} last={8} position={position} />
      <Line first={8} last={TUNE.length} position={position} />
    </div>
  )
}
