import type { ReactNode } from 'react'
import type { Mark } from '../game/game'
import { PlayedTile, type PlayedTileProps } from '../results/PlayedTile'
import './PlayedTiles.css'

const doNothing = () => {}
const marksOf = (letters: string): Mark[] => [...letters].map((letter) => (letter === 'f' ? 'fast' : letter === 's' ? 'slow' : 'retried'))

const DAILY: PlayedTileProps = {
  type: 'daily',
  title: 'Daily deck',
  score: '987',
  grade: 'S+',
  marks: marksOf('ffffffffff'),
  everyone: { completed: 41, likes: 12 },
  liked: true,
}

/** One day's games, with the longest title, score and pattern to expect. */
const HISTORY: readonly PlayedTileProps[] = [
  DAILY,
  { type: 'endless', title: 'Endless', score: '12480', marks: marksOf('ffffffsfffrffffsffffffsffrffsfsr'), facts: '32 numbers · 91%' },
  { type: 'timeAttack', title: 'Time Attack', score: '2384', marks: marksOf('fffsffffrffffsffff'), facts: '18 numbers · 95%' },
  { type: 'duel', title: 'Duel', score: '5:3', marks: marksOf('fsffrfsf'), facts: 'Won · 2 players' },
  { type: 'practice', title: 'Practice', score: '640', grade: 'B+', marks: marksOf('fsrsfrfssf'), facts: '64.0 s · 83%', isReplay: true },
]

const DAYS: readonly PlayedTileProps[] = [
  { type: 'daily', title: 'Fri 1 Jan', isToday: true, everyone: { completed: 5, likes: 0 } },
  { ...DAILY, title: 'Thu 31 Dec' },
  { type: 'daily', title: 'Wed 30 Dec', score: '640', grade: 'B+', marks: marksOf('fsrsfrfssf'), everyone: { completed: 47, likes: 3 } },
  { type: 'daily', title: 'Tue 29 Dec', everyone: { completed: 38, likes: 2 } },
  { type: 'daily', title: 'Mon 28 Dec', score: '812', grade: 'A+', marks: marksOf('ffsffrffsf'), everyone: { completed: 1204, likes: 207 } },
  { type: 'daily', title: 'Sun 27 Dec', score: '184', marks: marksOf('ffs'), isQuit: true, everyone: { completed: 29, likes: 1 } },
]

const list = (name: string, games: readonly PlayedTileProps[]) => (
  <section>
    <h3>{name}</h3>
    <ul className="game-list played-list">
      {games.map((game, i) => (
        <li key={i}>
          <PlayedTile {...game} onClick={game.type === 'duel' ? undefined : doNothing} />
        </li>
      ))}
    </ul>
  </section>
)

const endless = (score: string, count: number): PlayedTileProps => ({
  type: 'endless',
  title: 'Endless',
  score,
  marks: marksOf('fffsffrfffsf'.repeat(Math.ceil(count / 12)).slice(0, count)),
  facts: `${count} numbers`,
})

interface Sample {
  name: string
  purpose: string
  sample: ReactNode
}

export const PLAYED_TILES: readonly Sample[] = [
  {
    name: '.played-tile',
    purpose:
      'Two in a row on a phone, and more in a wider window. Daily decks have everyone’s counts at the bottom, and other games their facts. A duel has no deck to open, so it isn’t a button. The calendar doesn’t use the tile yet: its samples are a proposal, as a list of days with the newest first.',
    sample: (
      <div className="played-phone">
        {list('History', HISTORY)}
        {list('Calendar (proposal)', DAYS)}
      </div>
    ),
  },
  {
    name: 'Squares by length',
    purpose:
      'Up to 10 numbers: 11px squares with the marks’ own shapes. Up to 40: 5px. Up to 96: 3px. More: 2px, as in today’s day tile. The smaller ones differ only in colour, and the deck’s own page shows their shapes.',
    sample: (
      <div className="played-phone">
        {list('Endless', [endless('1039', 10), endless('2384', 20), endless('12480', 40), endless('31920', 60), endless('48210', 96), endless('71655', 150)])}
      </div>
    ),
  },
  {
    name: 'Other states',
    purpose: 'A personal best with its gold edge, a hand-picked deck, a quit game, and a daily deck with only its score left.',
    sample: (
      <div className="played-phone">
        {list('History', [
          { type: 'practice', title: 'Practice', score: '1039', grade: 'S+', marks: marksOf('ffffffsfff'), facts: '3 decks · 58.1 s · 100%', isBest: true },
          { type: 'picked', title: 'Hand-picked deck', score: '412', grade: 'B', marks: marksOf('fsffrf'), facts: '38.2 s · 86%' },
          { type: 'practice', title: 'Practice', score: '184', marks: marksOf('ffs'), facts: '3 numbers · 100%', isQuit: true },
          { type: 'daily', title: 'Daily deck', score: '700', everyone: { completed: 33, likes: 4 } },
        ])}
      </div>
    ),
  },
]
