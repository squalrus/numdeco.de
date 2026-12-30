import { useState, type ComponentType, type CSSProperties, type ReactNode } from 'react'
import { flushSync } from 'react-dom'
import { MarkIcon } from '../results/RunPattern'
import * as icons from '../shell/icons'
import { CheckIcon, CoinIcon, SoundIcon } from '../shell/icons'
import { playDemo } from '../sound/sounds'
import { SOUND_STYLES } from '../sound/soundStyles'
import { SoundRow, ThemeRow } from '../store/StoreRow'
import { ThemeGroups } from '../store/ThemeGroups'
import { ThemeTile, Tile } from '../store/Tile'
import { TEXTS } from '../text/text'
import { previewTheme } from '../themes/currentTheme'
import { BUTTONS, COLOUR_PURPOSES, FIELDS, GRAPH_COLOUR_PURPOSES, ICON_PURPOSES, TEXT_STYLES } from './patterns'
import { DECK_CARDS } from './DeckCards'
import { coloursIn, textSizes, type Colour } from './readCss'
import './StylePage.css'

const THEMES = ['light', 'dark'] as const
/** Larger ones are for a single number or word, so they'd only fill the page. */
const LARGEST_SAMPLE_REM = 3

/** In the order they're on the page. */
const SECTIONS = [
  'Deck cards',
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
        {SECTIONS.map((name) => (
          <button key={name} type="button" className="small-button" onClick={() => goTo(name)}>
            {name}
          </button>
        ))}
      </nav>

      <Section {...section('Deck cards')}>
        <p className="quiet">A deck, and how it went once it’s played: on the home screen, the result screen and the deck’s own page.</p>
        <ul>
          {DECK_CARDS.map(({ name, purpose, card }) => (
            <li key={name} className="style-card">
              <div>
                <code>{name}</code>
                <p>{purpose}</p>
              </div>
              <Themes>{card}</Themes>
            </li>
          ))}
        </ul>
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
        <ul>
          {TILES.map(({ name, purpose, tiles }) => (
            <li key={name} className="style-card">
              <div>
                <code>{name}</code>
                <p>{purpose}</p>
              </div>
              <Themes>{tiles}</Themes>
            </li>
          ))}
        </ul>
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
              {BUTTONS.filter((button) => baseOf(button) === base).map(({ className, label, purpose, where, disabled }) => (
                <li key={className + label} className="style-row">
                  <Themes>
                    <button type="button" className={className} aria-disabled={disabled}>
                      {label}
                    </button>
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
            const Icon = icons[name as keyof typeof icons] as ComponentType<{ size: number; on: boolean }>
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

/** Only to look at, so pressing them does nothing but play a sound. */
const TILES: readonly { name: string; purpose: string; tiles: ReactNode }[] = [
  {
    name: 'Theme in the store',
    purpose: 'One to buy, one that’s too expensive, and one the player has.',
    tiles: (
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
    tiles: (
      <ul className="tiles">
        <li><ThemeTile id="mint" isCurrent onClick={doNothing}><CheckIcon /></ThemeTile></li>
        <li><ThemeTile id="cyberpunk" onClick={doNothing} /></li>
      </ul>
    ),
  },
  {
    name: 'Sound in the store',
    purpose: 'The same, but with a button to listen.',
    tiles: (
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
    tiles: (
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
  const colours = coloursIn('index.css').map((colour) => [`--${colour.name}`, colour[theme]])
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
