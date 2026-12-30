import type { ComponentType, CSSProperties, ReactNode } from 'react'
import { MarkIcon } from '../results/RunPattern'
import * as icons from '../shell/icons'
import { SoundIcon } from '../shell/icons'
import { playDemo } from '../sound/sounds'
import { SOUND_PRICES, SOUND_STYLES } from '../sound/soundStyles'
import { addCoins } from '../store/coins'
import { ThemeGroups } from '../store/ThemeGroups'
import { ThemeTile, Tile } from '../store/Tile'
import { TEXTS } from '../text/text'
import { previewTheme } from '../themes/currentTheme'
import { THEME_PRICES } from '../themes/themes'
import { BUTTONS, COLOUR_PURPOSES, FIELDS, GRAPH_COLOUR_PURPOSES, ICON_PURPOSES, TEXT_STYLES } from './patterns'
import { coloursIn, filesUsing, textSizes, type Colour } from './readCss'
import './StylePage.css'

const THEMES = ['light', 'dark'] as const
/** Larger ones are for a single number or word, so they'd only fill the page. */
const LARGEST_SAMPLE_REM = 3

/** Every visual pattern and what it's for. Only for designers: nothing links here, and it's only in English. */
export default function StylePage() {
  return (
    <div className="style-page" lang="en">
      <div>
        <h1 className="title">Visual patterns</h1>
        <p className="quiet">
          For designers, and only in English. Colours, text sizes and the files that use them are read from the site’s
          stylesheets, so they’re always up to date.
        </p>
      </div>

      <section>
        <h2>Colours</h2>
        <Colours colours={coloursIn('index.css')} purposes={COLOUR_PURPOSES} />
      </section>

      <section>
        <h2>Themes</h2>
        <p className="quiet">
          Each in its own colours, with its price. Press one to preview it on the whole site until the page is loaded again.
        </p>
        <ThemeGroups
          has={() => true}
          tile={(id) => (
            <ThemeTile id={id} onClick={() => previewTheme(id)}>
              {THEME_PRICES[id] === 0 ? 'Free' : `${THEME_PRICES[id]} coins`}
            </ThemeTile>
          )}
        />
        <h2>Sounds</h2>
        <p className="quiet">Press one to hear a key twice, a right answer, a wrong answer and the end of a game.</p>
        <ul className="tiles">
          {SOUND_STYLES.map((id) => (
            <li key={id}>
              <Tile icon={<SoundIcon size={32} on />} name={TEXTS.en.sound.names[id]} onClick={() => playDemo(id)}>
                {SOUND_PRICES[id] === 0 ? 'Free' : `${SOUND_PRICES[id]} coins`}
              </Tile>
            </li>
          ))}
        </ul>
        {import.meta.env.DEV && (
          <button type="button" className="button" onClick={() => addCoins(100)}>
            Add 100 coins (only in development)
          </button>
        )}
      </section>

      <section>
        <h2>Graph colours</h2>
        <p className="quiet">Only for the types of game in Stats, in an order that stays apart for colour-blind players.</p>
        <Colours colours={coloursIn('results/DayGraph.css')} purposes={GRAPH_COLOUR_PURPOSES} />
      </section>

      <section>
        <h2>Buttons</h2>
        <ul>
          {BUTTONS.map(({ className, label, purpose, where, disabled }) => (
            <li key={className + label} className="style-row">
              <Themes>
                <button type="button" className={className} aria-disabled={disabled}>
                  {label}
                </button>
              </Themes>
              <div>
                <code>.{className.replaceAll(' ', '.')}</code>
                <p>{purpose}</p>
                <small>{where}</small>
              </div>
            </li>
          ))}
        </ul>
      </section>

      <section>
        <h2>Text fields</h2>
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
      </section>

      <section>
        <h2>Text styles</h2>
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
      </section>

      <section>
        <h2>Text sizes</h2>
        <p className="quiet">The named ones are the only sizes up to 24px. Sizes that follow the window or their parent aren’t listed.</p>
        <ul>
          {textSizes().map(({ rem, name, count, files }) => (
            <li key={rem} className="style-size">
              <span style={{ fontSize: `${Math.min(rem, LARGEST_SAMPLE_REM)}rem` }}>21</span>
              <div>
                <code>{name ? `--${name}` : `${rem}rem`}</code> {rem * 16}px, used {count === 1 ? 'once' : `${count} times`}
                {rem > LARGEST_SAMPLE_REM && ', shown smaller here'}
                <small>{files.join(', ')}</small>
              </div>
            </li>
          ))}
        </ul>
      </section>

      <section>
        <h2>Icons</h2>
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
      </section>

      <section>
        <h2>Pattern marks</h2>
        <p className="quiet">How each number went. Each has its own shape, so nobody needs the colour.</p>
        <ul className="style-icons run-marks">
          {(['fast', 'slow', 'retried'] as const).map((mark) => (
            <li key={mark} className="run">
              <MarkIcon mark={mark} />
              <code>.{mark}</code>
            </li>
          ))}
        </ul>
      </section>
    </div>
  )
}

/**
 * The same thing in light and dark, whatever the site is set to. Each sample sets every colour
 * itself, because the build makes light-dark() follow the whole page's theme only.
 */
function Themes({ children }: { children: ReactNode }) {
  return THEMES.map((theme) => (
    <div key={theme} className="style-sample" style={coloursOf(theme)}>
      {children}
    </div>
  ))
}

function coloursOf(theme: (typeof THEMES)[number]): CSSProperties {
  const colours = coloursIn('index.css').map((colour) => [`--${colour.name}`, colour[theme]])
  return { colorScheme: theme, ...Object.fromEntries(colours) }
}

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
            <small>{filesUsing(colour.name).join(', ')}</small>
          </div>
        </li>
      ))}
    </ul>
  )
}
