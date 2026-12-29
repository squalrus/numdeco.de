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
  line: 'Thin lines that divide, such as between rows. Too faint for the border of a control.',
  edge: 'Borders of controls: buttons, fields and header tools.',
  accent: 'The main action, focus rings, and what the player should notice, such as a new best.',
  'on-accent': 'Text on the accent colour.',
  warn: 'Wrong answers and problems. Always with a symbol or words, never colour alone.',
  good: 'Right answers, and confirmations such as “Copied”.',
  gold: 'Personal bests in History.',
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
    where: 'Adding numbers to a deck, and liking one',
  },
  {
    className: 'small-button',
    label: 'Not available',
    purpose: 'A small button that can’t be used yet.',
    where: 'Forms and full decks',
    disabled: true,
  },
  {
    className: 'header-deck',
    label: 'Play a deck',
    purpose: 'The one action in the header, in the accent colour.',
    where: 'The start screen’s header',
  },
  {
    className: 'play-tool',
    label: 'Quit',
    purpose: 'The game’s own buttons in the header.',
    where: 'Playing alone or live, and the try-out',
  },
  {
    className: 'ruleset-button',
    label: 'English',
    purpose: 'A header button that opens a choice. The sound and theme buttons look the same, with only a symbol.',
    where: 'The header, except while playing',
  },
  {
    className: 'deck-id',
    label: 'Deck wrb1-w7v9',
    purpose: 'Copies the deck ID. Plain until the mouse is over it, but outlined in the header.',
    where: 'The result screen, History and the header while playing',
  },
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
  LeftIcon: 'Previous month',
  RightIcon: 'Next month',
  PlayIcon: 'Play a deck',
  DeckIcon: 'My decks',
  HelpIcon: 'How it works',
  HistoryIcon: 'History',
  FriendsIcon: 'Play with friends',
  EndlessIcon: 'Endless',
  StarIcon: 'Stars on GitHub',
  LikeIcon: 'Like a published deck',
  SoundIcon: 'Sound on or off',
  ClockIcon: 'A daily deck that isn’t open yet',
}
