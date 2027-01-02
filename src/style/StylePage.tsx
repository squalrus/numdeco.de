import { useState, type ComponentProps, type ComponentType, type CSSProperties, type ReactNode } from 'react'
import { flushSync } from 'react-dom'
import { DayTileButton } from '../daily/DayTile'
import { LikeButton, LikeCount, PlayedCount } from '../daily/Likes'
import type { Mark } from '../game/game'
import { ModeCard } from '../game/ModeCard'
import { MODE_IDS } from '../game/modes'
import { modeLength, ModeSign } from '../game/ModeSign'
import { MarkIcon } from '../results/RunPattern'
import * as icons from '../shell/icons'
import { CheckIcon, CodeIcon, CoinIcon, LanguageIcon, NewsIcon, PrivacyIcon, SoundIcon, StarIcon } from '../shell/icons'
import { playDemo } from '../sound/sounds'
import { SOUND_STYLES } from '../sound/soundStyles'
import { SoundRow, ThemeRow } from '../store/StoreRow'
import { ThemeGroups } from '../store/ThemeGroups'
import { ThemeTile, Tile } from '../store/Tile'
import { TEXTS } from '../text/text'
import { previewTheme } from '../themes/currentTheme'
import { BUTTONS, COLOUR_PURPOSES, FIELDS, GRAPH_COLOUR_PURPOSES, ICON_PURPOSES, TEXT_STYLES } from './patterns'
import { DECK_CARDS } from './DeckCards'
import { PLAYED_TILES } from './PlayedTiles'
import { coloursIn, textSizes, type Colour } from './readCss'
import '../daily/Calendar.css'
import '../shell/Menu.css'
import './StylePage.css'

const THEMES = ['light', 'dark'] as const
/** Larger ones are for a single number or word, so they'd only fill the page. */
const LARGEST_SAMPLE_REM = 3

/** In the order they're on the page. */
const SECTIONS = [
  'Deck cards',
  'Likes and plays',
  'Day tiles',
  'Played tiles',
  'Mode cards',
  'Menu rows',
  'Colours',
  'Themes',
  'Sounds',
  'Tiles',
  'Graph colours',
  'Buttons',
  'Text fields',
  'Text styles',
  'Text sizes',
  'Icons',
  'Pattern marks',
] as const
type SectionName = (typeof SECTIONS)[number]

/** Every visual pattern and what it's for. Only for designers: nothing links here, and it's only in English. */
export default function StylePage() {
  const [open, setOpen] = useState<readonly SectionName[]>([SECTIONS[0]])
  const areAllOpen = open.length === SECTIONS.length
  const section = (name: SectionName) => ({
    name,
    isOpen: open.includes(name),
    onToggle: (isOpen: boolean) =>
      setOpen((open) => (isOpen === open.includes(name) ? open : isOpen ? [...open, name] : open.filter((other) => other !== name))),
  })

  function goTo(name: SectionName) {
    flushSync(() => section(name).onToggle(true))
    document.getElementById(idOf(name))?.scrollIntoView()
  }

  return (
    <div className="style-page" lang="en">
      <div>
        <h1 className="title">Visual patterns</h1>
        <p className="quiet">
          For designers, and only in English. Colours and text sizes are read from the site’s stylesheets, so they’re always up to date.
        </p>
      </div>

      <nav className="style-nav" aria-label="Sections">
        <button type="button" className="small-button" onClick={() => setOpen(areAllOpen ? [] : SECTIONS)}>
          {areAllOpen ? 'Close all' : 'Open all'}
        </button>
        <ul>
          {SECTIONS.map((name) => (
            <li key={name}>
              <button type="button" className={open.includes(name) ? 'is-open' : undefined} onClick={() => goTo(name)}>
                {name}
              </button>
            </li>
          ))}
        </ul>
      </nav>

      <div>
        <Section {...section('Deck cards')}>
          <p className="quiet">A deck, and how it went once it’s played: on the home screen, the result screen and the deck’s own page.</p>
          <Samples samples={DECK_CARDS.map(({ card, ...rest }) => ({ ...rest, sample: card }))} />
        </Section>

        <Section {...section('Likes and plays')}>
          <p className="quiet">
            Only for daily decks. The number is everyone’s, and zero is shown too. The icon is an outline until the player is one of them, then it’s filled in and green. Screen readers hear “including you”.
          </p>
          <Samples samples={COUNTS} />
        </Section>

        <Section {...section('Day tiles')}>
          <p className="quiet">A daily deck as a button: the player’s score, a tiny square for each number, and everyone’s counts. The same in the calendar and on the home screen.</p>
          <Samples samples={DAY_TILES} />
        </Section>

        <Section {...section('Played tiles')}>
          <p className="quiet">
            A game and how it went, under Personal bests and Games in Stats. Shown as wide as a phone. The corner has the colour of the type of game. Each number is a square, in a size that depends on how many there are.
          </p>
          <Samples samples={PLAYED_TILES} />
        </Section>

        <Section {...section('Mode cards')}>
          <p className="quiet">The whole card is one button. What looks like a button inside it only says what pressing does.</p>
          <Samples samples={MODE_CARDS} />
        </Section>

        <Section {...section('Menu rows')}>
          <p className="quiet">The dialog behind the menu button: everything few players need. Each row has an icon, a name and sometimes a value on the right.</p>
          <Samples samples={MENU_ROWS} />
        </Section>

        <Section {...section('Colours')}>
          <Colours colours={coloursIn('index.css')} purposes={COLOUR_PURPOSES} />
        </Section>

        <Section {...section('Themes')}>
          <p className="quiet">
            Each in its own colours. Press one to preview it on the whole site until the page is loaded again.
          </p>
          <ThemeGroups
            has={() => true}
            tile={(id) => <ThemeTile id={id} onClick={() => previewTheme(id)} />}
          />
        </Section>

        <Section {...section('Sounds')}>
          <p className="quiet">Press one to hear its first tone, the one for a key.</p>
          <ul className="tiles">
            {SOUND_STYLES.map((id) => (
              <li key={id}>
                <Tile icon={<SoundIcon size={20} on />} name={TEXTS.en.sound.names[id]} onClick={() => playDemo(id)} />
              </li>
            ))}
          </ul>
        </Section>

        <Section {...section('Tiles')}>
          <p className="quiet">How themes and sounds are offered: in the store, and in the dialogs to choose among those a player has.</p>
          <Samples samples={TILES} />
        </Section>

        <Section {...section('Graph colours')}>
          <p className="quiet">Only for the types of game in Stats, in an order that stays apart for colour-blind players.</p>
          <Colours colours={coloursIn('results/DayGraph.css')} purposes={GRAPH_COLOUR_PURPOSES} />
        </Section>

        <Section {...section('Buttons')}>
          {[...new Set(BUTTONS.map(baseOf))].map((base) => (
            <div key={base} className="style-group">
              <h3>
                <code>.{base}</code>
              </h3>
              <ul>
                {BUTTONS.filter((button) => baseOf(button) === base).map(({ className, label, icon, purpose, where, disabled }) => (
                  <li key={className + label} className="style-row">
                    <Themes>
                      <SampleButton {...{ className, label, icon, disabled }} />
                    </Themes>
                    <div>
                      <code>
                        .{className.replaceAll(' ', '.')}
                        {disabled && '[aria-disabled]'}
                      </code>
                      <p>{purpose}</p>
                      <small>{where}</small>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </Section>

        <Section {...section('Text fields')}>
          <ul>
            {FIELDS.map(({ label, value, purpose, invalid }) => (
              <li key={label} className="style-row">
                <Themes>
                  <input className="field" aria-label={label} aria-invalid={invalid} defaultValue={value} />
                </Themes>
                <div>
                  <code>.field{invalid && '[aria-invalid]'}</code>
                  <p>{purpose}</p>
                </div>
              </li>
            ))}
          </ul>
        </Section>

        <Section {...section('Text styles')}>
          <ul>
            {TEXT_STYLES.map(({ className, sample, purpose }) => (
              <li key={className} className="style-row">
                <Themes>
                  <span className={className}>{sample}</span>
                </Themes>
                <div>
                  <code>.{className}</code>
                  <p>{purpose}</p>
                </div>
              </li>
            ))}
          </ul>
        </Section>

        <Section {...section('Text sizes')}>
          <p className="quiet">The named ones are the only sizes up to 24px. Sizes that follow the window or their parent aren’t listed.</p>
          <ul>
            {textSizes().map(({ rem, name, count }) => (
              <li key={rem} className="style-size">
                <span style={{ fontSize: `${Math.min(rem, LARGEST_SAMPLE_REM)}rem` }}>21</span>
                <div>
                  <code>{name ? `--${name}` : `${rem}rem`}</code> {rem * 16}px, used {count === 1 ? 'once' : `${count} times`}
                  {rem > LARGEST_SAMPLE_REM && ', shown smaller here'}
                </div>
              </li>
            ))}
          </ul>
        </Section>

        <Section {...section('Icons')}>
          <p className="quiet">Always next to words, or on a button with a label for screen readers.</p>
          <ul className="style-icons">
            {Object.entries(ICON_PURPOSES).map(([name, purpose]) => {
              const Icon = iconOf(name as keyof typeof icons)
              return (
                <li key={name}>
                  <Icon size={24} on />
                  <div>
                    <code>{name}</code>
                    <small>{purpose}</small>
                  </div>
                </li>
              )
            })}
          </ul>
        </Section>

        <Section {...section('Pattern marks')}>
          <p className="quiet">How each number went. Each has its own shape, so nobody needs the colour.</p>
          <ul className="style-icons run-marks">
            {(['fast', 'slow', 'retried'] as const).map((mark) => (
              <li key={mark} className="run">
                <MarkIcon mark={mark} />
                <code>.{mark}</code>
              </li>
            ))}
          </ul>
        </Section>
      </div>
    </div>
  )
}

/** Some icons have a second state, which the others ignore. */
const iconOf = (name: keyof typeof icons) => icons[name] as ComponentType<{ size?: number; on: boolean }>

function SampleButton({ className, label, icon, disabled }: Pick<(typeof BUTTONS)[number], 'className' | 'label' | 'icon' | 'disabled'>) {
  const Icon = icon && iconOf(icon)
  const isSymbol = className.endsWith(' symbol')
  return (
    <button type="button" className={className} aria-disabled={disabled} aria-label={isSymbol ? label : undefined}>
      {Icon && <Icon on />}
      {!isSymbol && label}
    </button>
  )
}

/** The class that a button's variations build on. */
const baseOf = ({ className }: { className: string }) => className.split(' ')[0]!

const doNothing = () => {}
const PRICE = (
  <>
    <CoinIcon size={18} /> 10
  </>
)
const OWNED = (
  <>
    <CheckIcon /> Yours
  </>
)

interface Sample {
  name: string
  purpose: string
  sample: ReactNode
}

const t = TEXTS.en
const marksOf = (letters: string): Mark[] => [...letters].map((letter) => (letter === 'f' ? 'fast' : letter === 's' ? 'slow' : 'retried'))

const counts = (hasPlayed: boolean, liked: boolean) => (
  <div className="style-inline">
    <PlayedCount played={41} hasPlayed={hasPlayed} />
    <LikeCount likes={12} liked={liked} />
  </div>
)
const likeButton = (liked: boolean) => <LikeButton likes={{ liked, canLike: true, toggle: doNothing }} />

const COUNTS: readonly Sample[] = [
  { name: 'Neither', purpose: 'Others played and like the deck, but not this player.', sample: counts(false, false) },
  { name: 'Played', purpose: 'The player is one of the 41.', sample: counts(true, false) },
  { name: 'Played and liked', purpose: 'The player is in both counts. A deck can only be liked once it’s played.', sample: counts(true, true) },
  { name: 'Like button', purpose: 'On the deck’s own page and its result, once it’s played.', sample: likeButton(false) },
  { name: 'Like button, pressed', purpose: 'The same filled icon as in the count. Pressing it again takes the like back.', sample: likeButton(true) },
]

const dayTile = (title: string | number, rest: Partial<ComponentProps<typeof DayTileButton>>) => (
  <DayTileButton title={title} isToday={false} marks={[]} liked={false} unplayedToday={t.today} label={(state) => `${title}, ${state}`} onClick={doNothing} {...rest} />
)

const DAY_TILES: readonly Sample[] = [
  {
    name: '.day-tile',
    purpose:
      'Missed, played, played and liked, today, and a day that isn’t open yet. The last one is from the home screen, where the title has the weekday. Counts above 9,999 are shortened.',
    sample: (
      <div className="calendar-days">
        {dayTile(1, { everyone: { completed: 38, likes: 0 } })}
        {dayTile(2, { score: 812, marks: marksOf('ffsffrffsf'), everyone: { completed: 41, likes: 12 } })}
        {dayTile(3, { score: 987, marks: marksOf('ffffffffff'), liked: true, everyone: { completed: 12_345, likes: 207 } })}
        {dayTile(4, { isToday: true, everyone: { completed: 5, likes: 0 } })}
        <span className="day-tile future">5</span>
        {dayTile('Mon 28', { score: 640, marks: marksOf('fsrsfrfssf'), everyone: { completed: 47, likes: 3 } })}
      </div>
    ),
  },
]

const modeCards = (choice: (isFirst: boolean) => { action: string; isChosen?: boolean }) => (
  <div className="modes">
    {MODE_IDS.map((id, i) => (
      <ModeCard key={id} sign={<ModeSign id={id} />} name={t.modes[id]} length={modeLength(t, id)} {...choice(i === 0)} onClick={doNothing} />
    ))}
  </div>
)

const MODE_CARDS: readonly Sample[] = [
  { name: 'To play', purpose: 'On the home screen. Outlined, so today’s deck stays the first choice.', sample: modeCards(() => ({ action: t.play })) },
  {
    name: 'To choose',
    purpose: 'For the host of a lobby, who also gets the daily deck and Duel. The first is the chosen one.',
    sample: modeCards((isChosen) => ({ isChosen, action: isChosen ? t.lobby.chosen : t.lobby.choose })),
  },
]

/** Written out here, because the real menu asks GitHub for its stars. */
const MENU_ROWS: readonly Sample[] = [
  {
    name: '.menu-list',
    purpose: 'A setting with what it’s set to, and links with and without a value.',
    sample: (
      <ul className="menu-list">
        <li><button type="button"><LanguageIcon />Number language <span className="menu-value">English</span></button></li>
        <li><button type="button"><NewsIcon />{t.shell.whatsNew} <span className="menu-value">v1.2.3</span></button></li>
        <li><button type="button"><PrivacyIcon />{t.shell.privacy}</button></li>
        <li><button type="button"><CodeIcon />GitHub <span className="menu-value"><StarIcon /> 12</span></button></li>
      </ul>
    ),
  },
]

/** Only to look at, so pressing them does nothing but play a sound. */
const TILES: readonly Sample[] = [
  {
    name: 'Theme in the store',
    purpose: 'One to buy, one that’s too expensive, and one the player has.',
    sample: (
      <ul className="for-sale">
        <li><ThemeRow id="mint" spokenPrice="10 coins" onBuy={doNothing}>{PRICE}</ThemeRow></li>
        <li><ThemeRow id="ocean" spokenPrice="10 coins" isDisabled onBuy={doNothing}>{PRICE}</ThemeRow></li>
        <li><ThemeRow id="cyberpunk" spokenPrice="Yours" isDisabled onBuy={doNothing}>{OWNED}</ThemeRow></li>
      </ul>
    ),
  },
  {
    name: 'Theme to choose',
    purpose: 'In the dialog of the theme button. The first is the one in use.',
    sample: (
      <ul className="tiles">
        <li><ThemeTile id="mint" isCurrent onClick={doNothing}><CheckIcon /></ThemeTile></li>
        <li><ThemeTile id="cyberpunk" onClick={doNothing} /></li>
      </ul>
    ),
  },
  {
    name: 'Sound in the store',
    purpose: 'The same, but with a button to listen.',
    sample: (
      <ul className="for-sale">
        <li><SoundRow id={SOUND_STYLES[1]!} spokenPrice="10 coins" onBuy={doNothing}>{PRICE}</SoundRow></li>
        <li><SoundRow id={SOUND_STYLES[2]!} spokenPrice="10 coins" isDisabled onBuy={doNothing}>{PRICE}</SoundRow></li>
        <li><SoundRow id={SOUND_STYLES[3]!} spokenPrice="Yours" isDisabled onBuy={doNothing}>{OWNED}</SoundRow></li>
      </ul>
    ),
  },
  {
    name: 'Sound to choose',
    purpose: 'In the dialog of the sound button. The first is the one in use.',
    sample: (
      <ul className="tiles">
        <li><Tile isCurrent icon={<SoundIcon size={20} on />} name="On" onClick={doNothing}><CheckIcon /></Tile></li>
        <li><Tile icon={<SoundIcon size={20} on={false} />} name="Off" onClick={doNothing} /></li>
      </ul>
    ),
  },
]

const idOf = (name: SectionName) => name.toLowerCase().replaceAll(' ', '-')

interface SectionProps {
  name: SectionName
  isOpen: boolean
  onToggle: (isOpen: boolean) => void
  children: ReactNode
}

/** One kind of pattern, which can be folded away. Only an open one is drawn, because all of them together are slow. */
function Section({ name, isOpen, onToggle, children }: SectionProps) {
  return (
    <details id={idOf(name)} open={isOpen} onToggle={(event) => onToggle(event.currentTarget.open)}>
      <summary>
        <h2>{name}</h2>
      </summary>
      {isOpen && <div className="style-section">{children}</div>}
    </details>
  )
}

/** Large samples, each with its name and purpose above it. */
function Samples({ samples }: { samples: readonly Sample[] }) {
  return (
    <ul>
      {samples.map(({ name, purpose, sample }) => (
        <li key={name} className="style-card">
          <div>
            <code>{name}</code>
            <p>{purpose}</p>
          </div>
          <Themes>{sample}</Themes>
        </li>
      ))}
    </ul>
  )
}

/**
 * The same thing in light and dark, whatever the site is set to. Each sample sets every colour
 * itself, because the build makes light-dark() follow the whole page's theme only.
 */
function Themes({ children }: { children: ReactNode }) {
  return THEMES.map((theme) => (
    <div key={theme} className="style-sample" style={THEME_COLOURS[theme]}>
      {children}
    </div>
  ))
}

function coloursOf(theme: (typeof THEMES)[number]): CSSProperties {
  const colours = [...coloursIn('index.css'), ...coloursIn('results/DayGraph.css')].map((colour) => [`--${colour.name}`, colour[theme]])
  return { colorScheme: theme, ...Object.fromEntries(colours) }
}

const THEME_COLOURS = { light: coloursOf('light'), dark: coloursOf('dark') }

function Colours({ colours, purposes }: { colours: Colour[]; purposes: Record<string, string> }) {
  return (
    <ul>
      {colours.map((colour) => (
        <li key={colour.name} className="style-row">
          {THEMES.map((theme) => (
            <div key={theme} className="style-swatch">
              <span style={{ background: colour[theme] }} />
              <small>{colour[theme]}</small>
            </div>
          ))}
          <div>
            <code>--{colour.name}</code>
            <p>{purposes[colour.name]}</p>
          </div>
        </li>
      ))}
    </ul>
  )
}
