import type * as icons from '../shell/icons'

/*
 * What each visual pattern is for. Only designers see this, so it's only in English and not
 * in src/text/. A test checks that every colour is described, and the build every icon.
 */

export const COLOUR_PURPOSES: Record<string, string> = {
  page: 'Behind everything. Also the fill of small buttons, so they show on a surface.',
  surface: 'Buttons, cards, fields and list rows: anything that lies on the page.',
  key: 'Keypad keys, and anything disabled or pressed.',
  ink: 'Text, and the border of a control under the mouse.',
  quiet: 'Text that matters less: help, facts, labels, and links that lead back.',
  line: 'Lines that divide, such as between rows. Too faint for the border of a control, unless its fill shows it too.',
  edge: 'Borders of controls: buttons, fields and header tools.',
  accent: 'The main action, focus rings, and what the player should notice, such as a new best.',
  'on-accent': 'Text on the accent colour.',
  warn: 'Wrong answers and problems. Always with a symbol or words, never colour alone.',
  good: 'Right answers, and confirmations such as “Copied”.',
  gold: 'Personal bests in Stats.',
  unlit: 'Segments that are off, in the digits and the backdrop.',
}

export const GRAPH_COLOUR_PURPOSES: Record<string, string> = {
  daily: 'Daily deck',
  practice: 'Practice',
  'time-attack': 'Time Attack',
  endless: 'Endless',
  picked: 'Hand-picked decks',
  duel: 'Duel',
}

interface ButtonPattern {
  className: string
  label: string
  purpose: string
  where: string
  disabled?: boolean
}

export const BUTTONS: readonly ButtonPattern[] = [
  {
    className: 'button primary',
    label: 'Play',
    purpose: 'The one thing most people want next. At most one on a screen.',
    where: 'Nearly every screen',
  },
  {
    className: 'button',
    label: 'Share this game',
    purpose: 'Any other action.',
    where: 'Nearly every screen',
  },
  {
    className: 'button offer',
    label: 'New here? See how it works',
    purpose: 'A second choice that should still stand out.',
    where: 'How it works, before someone’s first game',
  },
  {
    className: 'button text',
    label: 'Back to start',
    purpose: 'Looks like a link. For leaving, and for actions few people need.',
    where: 'The end of most screens',
  },
  {
    className: 'button',
    label: 'Not available',
    purpose: 'Any button that can’t be used yet. The dashed border tells it apart without colour.',
    where: 'Forms, the calendar and the lobby',
    disabled: true,
  },
  {
    className: 'small-button',
    label: 'Add',
    purpose: 'An action on one row of a list, or beside a field.',
    where: 'My decks, the result screen, published decks and the lobby',
  },
  {
    className: 'small-button added',
    label: 'Added',
    purpose: 'A small button whose action is done.',
    where: 'Adding numbers to a deck',
  },
  {
    className: 'button added',
    label: 'Like this deck',
    purpose: 'A button whose action is done. Pressing it again takes that back.',
    where: 'Liking a daily or published deck',
  },
  {
    className: 'small-button',
    label: 'Not available',
    purpose: 'A small button that can’t be used yet.',
    where: 'Forms and full decks',
    disabled: true,
  },
  {
    className: 'header-button lobby-link',
    label: 'Lobby K7PQ',
    purpose: 'Back to the lobby the player is in, and Stay when asked about leaving it. Filled, so nobody forgets that friends are waiting.',
    where: 'The navigation, while in a lobby',
  },
  {
    className: 'header-button leave',
    label: 'Quit',
    purpose: 'Leaves a game. Only the border is tinted red, because plain red means a wrong answer.',
    where: 'The header while playing, alone or live',
  },
  {
    className: 'header-button',
    label: 'English',
    purpose: 'Any other button in the header. The sound and theme buttons have only a symbol, and the coin button a symbol and a number.',
    where: 'The header, and the try-out',
  },
  {
    className: 'deck-id',
    label: 'Deck wrb1-w7v9',
    purpose: 'Copies the deck ID. Plain until the mouse is over it, but outlined with a blue tint in the header.',
    where: 'The result screen, Stats and the header while playing',
  },
]

export const FIELDS: readonly { label: string; value: string; purpose: string; invalid?: boolean }[] = [
  { label: 'Text field', value: 'wrb1-w7v9', purpose: 'Every text field and list to choose from. As high as a button, so the two line up.' },
  { label: 'Wrong value', value: 'wrb1-w7v', purpose: 'A value that can’t be right. Always with words below that say why.', invalid: true },
]

export const TEXT_STYLES: readonly { className: string; sample: string; purpose: string }[] = [
  { className: 'title', sample: 'My decks', purpose: 'The heading of a screen.' },
  { className: 'lead', sample: 'Ten numbers with no time limit.', purpose: 'One or two sentences below the title, centred.' },
  { className: 'quiet', sample: 'Only you see the name.', purpose: 'Text that matters less, at the size around it.' },
  { className: 'accent', sample: '×1.3', purpose: 'A few characters to notice.' },
]

/** Icons are always next to words, or on a button with a label for screen readers. */
export const ICON_PURPOSES: Record<keyof typeof icons, string> = {
  CheckIcon: 'Right, done or chosen',
  CrossIcon: 'Wrong, failed or remove',
  CopyIcon: 'Copy the deck ID',
  DownIcon: 'Opens something, or moves a number down',
  UpIcon: 'Moves a number up',
  LeftIcon: 'Back, or the previous month',
  RightIcon: 'Next month',
  HomeIcon: 'The start screen',
  DeckIcon: 'Decks',
  HelpIcon: 'How it works',
  StatsIcon: 'Stats',
  FriendsIcon: 'Play with friends',
  EndlessIcon: 'Endless',
  StarIcon: 'Stars on GitHub',
  LikeIcon: 'Like a deck, or how many did',
  SoundIcon: 'Sound on or off, or a sound to listen to',
  ClockIcon: 'A daily deck that isn’t open yet',
  ThemeIcon: 'Light or dark mode, or a theme in its own colours',
  CoinIcon: 'The player’s coins, or a price in the store',
  ReplayIcon: 'Play again',
  ShareIcon: 'Share a deck, a score or a lobby',
  SaveIcon: 'Save a deck',
  QuitIcon: 'Quit a game',
}
