import { dayOfDeck, shortMonth, shortWeekday } from '../daily/daily'
import type { DeckInMode } from '../decks/ids'
import { DIGIT_HEIGHT, DIGIT_WIDTH, segmentPaths } from '../display/segments'
import type { Mark } from '../game/game'
import { modeLength, modeNumber } from '../game/ModeSign'
import { MODES } from '../game/modes'
import { gameTitle } from '../game/titles'
import { fitsInPicture, inRows } from '../results/pattern'
import { recordedGrade, type RecordedResult } from '../results/results'
import { ENDLESS_PATH } from '../shell/endlessPath'
import { decimal, type Text } from '../text/text'

/** As tall as what is on it, and never taller than wide, so chats and social networks show it without cropping. */
const WIDTH = 1080
const EDGE = 40
const LEFT = 104
const RIGHT = WIDTH - LEFT
const GAP = 36
const SCORE_HEIGHT = 170
const SIGN_HEIGHT = 120
/** The bottom of the digits, with their captions below. */
const DIGITS_BOTTOM = 330
const CAPTION_Y = DIGITS_BOTTOM + 42
/** The lines above and below the facts. */
const FACTS_TOP = CAPTION_Y + 30
const FACTS_BOTTOM = FACTS_TOP + 130
/** The space above and below the pattern. */
const PATTERN_SPACE = 36
const MARK_SIZE = 52
const MARK_GAP = 12
/** How high the counts are that stand in for a long pattern. */
const COUNTS_HEIGHT = 36
const MARKS = ['fast', 'slow', 'retried'] as const satisfies readonly Mark[]
const COLOURS = ['page', 'surface', 'ink', 'quiet', 'line', 'accent', 'unlit', 'good', 'warn'] as const
type Colours = Record<(typeof COLOURS)[number], string>

/**
 * Draws the played card as a picture to share, in the colours of the player's theme. It's made in
 * the browser, so nothing is sent anywhere. Returns undefined if the browser can't draw it.
 */
export async function scorePicture(t: Text, { deck, modeId }: DeckInMode, result: RecordedResult): Promise<File | undefined> {
  const { score, details } = result
  const canvas = document.createElement('canvas')
  const rows = details && fitsInPicture(details.marks) ? inRows(details.marks) : undefined
  const patternHeight = rows ? rows.length * (MARK_SIZE + MARK_GAP) - MARK_GAP : COUNTS_HEIGHT
  const patternTop = FACTS_BOTTOM + PATTERN_SPACE
  const addressY = (details ? patternTop + patternHeight : CAPTION_Y) + PATTERN_SPACE + 32
  const pictureHeight = addressY + 36 + EDGE
  canvas.width = WIDTH
  canvas.height = pictureHeight
  const context = canvas.getContext('2d')
  if (!context) return undefined
  await Promise.all([500, 600, 700].map((weight) => document.fonts.load(`${weight} 40px Barlow`)))
  const colours = currentColours()
  const pen = penFor(context, colours)

  context.fillStyle = colours.page
  context.fillRect(0, 0, WIDTH, pictureHeight)
  pen.box(EDGE, EDGE, WIDTH - 2 * EDGE, pictureHeight - 2 * EDGE, colours.accent, colours.surface)

  const day = modeId === 'practice' ? dayOfDeck(deck) : undefined
  pen.text(day === undefined ? gameTitle(t, deck, modeId) : t.dailyDeck, LEFT, 128, 56, 700, colours.ink, 'left')

  // The day or the length of the game.
  const rounds = deck.kind === 'picked' ? deck.challenges.length : undefined
  const sign = day === undefined ? modeNumber(modeId, rounds) : String(Number(day.slice(8)))
  const signWidth = sign === undefined ? SIGN_HEIGHT : digitsWidth(sign, SIGN_HEIGHT)
  if (sign !== undefined) pen.digits(sign, LEFT, DIGITS_BOTTOM - SIGN_HEIGHT, SIGN_HEIGHT, colours.accent)
  else pen.path(ENDLESS_PATH, LEFT, DIGITS_BOTTOM - SIGN_HEIGHT, SIGN_HEIGHT / 24, colours.accent)
  const signText = day === undefined ? modeLength(t, modeId, rounds) : `${shortWeekday(t, day)} · ${shortMonth(t, day)}`
  pen.text(signText, LEFT, CAPTION_Y, 32, 600, colours.quiet, 'left')

  // Shrinks a long score to the room that's left.
  const room = RIGHT - LEFT - signWidth - GAP
  const height = Math.min(SCORE_HEIGHT, (SCORE_HEIGHT * room) / digitsWidth(String(score), SCORE_HEIGHT))
  const width = digitsWidth(String(score), height)
  pen.digits(String(score), RIGHT - width, DIGITS_BOTTOM - height, height, colours.ink)
  pen.text(t.share.scoreToBeat, RIGHT - width / 2, CAPTION_Y, 32, 600, colours.quiet)

  if (details) {
    const { marks, quit, ms, accuracy } = details
    const grade = recordedGrade({ deck, modeId }, result)
    const hasCount = quit || 'timeLimit' in MODES[modeId].limits
    const facts = [
      hasCount ? [t.result.numbers, String(marks.length)] : [t.result.time, `${decimal(t, ms / 1000)} s`],
      [t.result.accuracy, `${accuracy}%`],
      ...(grade ? [[t.result.grade, grade] as const] : []),
    ] as const
    for (const y of [FACTS_TOP, FACTS_BOTTOM]) {
      context.fillStyle = colours.line
      context.fillRect(LEFT, y, RIGHT - LEFT, 2)
    }
    facts.forEach(([name, value], i) => {
      const x = LEFT + ((RIGHT - LEFT) * (i + 0.5)) / facts.length
      pen.text(name, x, FACTS_TOP + 48, 34, 500, colours.quiet)
      pen.text(value, x, FACTS_TOP + 104, 48, 700, colours.ink)
    })
    if (rows) pen.pattern(rows, patternTop)
    else {
      const counts = MARKS.map((mark) => [marks.filter((other) => other === mark).length, t.marks[mark]] as const)
      const text = counts.flatMap(([count, name]) => (count > 0 ? `${count} ${name}` : [])).join(' · ')
      pen.text(text, WIDTH / 2, patternTop + COUNTS_HEIGHT, 48, 600, colours.ink, 'center', RIGHT - LEFT)
    }
  }
  pen.text('numdeco.de', WIDTH / 2, addressY, 44, 700, colours.accent)

  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/png'))
  return blob ? new File([blob], 'numdecode.png', { type: 'image/png' }) : undefined
}

/** The theme's colours as the browser works them out, because a canvas can't read CSS variables. */
function currentColours(): Colours {
  const probe = document.body.appendChild(document.createElement('span'))
  const colours = COLOURS.map((name) => {
    probe.style.color = `var(--${name})`
    return [name, getComputedStyle(probe).color]
  })
  probe.remove()
  return Object.fromEntries(colours) as Colours
}

/** The same proportions as in SegmentDisplay.css. */
const digitsWidth = (digits: string, height: number) => height * (digits.length * 0.56 + (digits.length - 1) * 0.12)

function penFor(context: CanvasRenderingContext2D, colours: Colours) {
  const pen = {
    text(text: string, x: number, y: number, size: number, weight: number, colour: string, align: CanvasTextAlign = 'center', most?: number) {
      context.font = `${weight} ${size}px Barlow, system-ui, sans-serif`
      context.textAlign = align
      context.fillStyle = colour
      context.fillText(text, x, y, most)
    },
    box(x: number, y: number, width: number, height: number, border: string, fill?: string) {
      context.beginPath()
      context.roundRect(x, y, width, height, 10)
      if (fill) {
        context.fillStyle = fill
        context.fill()
      }
      context.strokeStyle = border
      context.lineWidth = 6
      context.stroke()
    },
    /** Fills a path, or draws its outline in 24ths of an icon. */
    path(path: string, x: number, y: number, scale: number, colour: string, isFilled = false) {
      context.save()
      context.translate(x, y)
      context.scale(scale, scale)
      context.fillStyle = context.strokeStyle = colour
      context.lineWidth = 2
      if (isFilled) context.fill(new Path2D(path))
      else context.stroke(new Path2D(path))
      context.restore()
    },
    digits(digits: string, x: number, y: number, height: number, colour: string) {
      const scale = height / DIGIT_HEIGHT
      ;[...digits].forEach((digit, i) => {
        const { lit, unlit } = segmentPaths(digit)
        const left = x + i * (DIGIT_WIDTH + 12) * scale
        pen.path(unlit, left, y, scale, colours.unlit, true)
        pen.path(lit, left, y, scale, colour, true)
      })
    },
    /** The squares of RunPattern, centred below a height. */
    pattern(rows: Mark[][][], top: number) {
      const [size, gap, groupGap] = [MARK_SIZE, MARK_GAP, 34]
      const widthOf = (groups: Mark[][]) =>
        groups.reduce((sum, group) => sum + group.length * (size + gap) - gap, (groups.length - 1) * groupGap)
      const left = (WIDTH - widthOf(rows[0] ?? [])) / 2
      rows.forEach((groups, row) => {
        let x = left
        for (const group of groups) {
          for (const mark of group) {
            pen.mark(mark, x, top + row * (size + gap), size / 20)
            x += size + gap
          }
          x += groupGap - gap
        }
      })
    },
    /** The same shapes as MarkIcon. */
    mark(mark: Mark, x: number, y: number, scale: number) {
      if (mark === 'fast') return pen.path('M0 0h20v20H0z', x, y, scale, colours.good, true)
      const colour = mark === 'slow' ? colours.ink : colours.warn
      pen.path('M1 1h18v18H1z', x, y, scale, colour)
      if (mark === 'slow') pen.path('M1 1h9v18H1z', x, y, scale, colour, true)
      else pen.path('M6 6l8 8M14 6l-8 8', x, y, scale, colour)
    },
  }
  return pen
}
