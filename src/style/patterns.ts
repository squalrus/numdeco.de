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
  warn: 'Wrong answers, problems, and buttons that delete something. Always with a symbol or words, never colour alone.',
  good: 'Right answers, and confirmations such as “Copied”.',
  gold: 'Personal bests in Stats, and coins.',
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
  /** In place of the label if the button has only a symbol, otherwise before it. */
  icon?: keyof typeof icons
  purpose: string
  where: string
  disabled?: boolean
}

/** Each base class first, then its variations. */
export const BUTTONS: readonly ButtonPattern[] = [
  {
    className: 'button',
    label: 'Share this game',
    icon: 'ShareIcon',
    purpose: 'Any other action.',
    where: 'Nearly every screen',
  },
  {
    className: 'button',
    label: 'Not available',
    purpose: 'Any button that can’t be used yet. The dashed border tells it apart without colour.',
    where: 'Forms, the Daily page and the lobby',
    disabled: true,
  },
  {
    className: 'button primary',
    label: 'Play',
    purpose: 'The one thing most people want next. At most one on a screen.',
    where: 'Nearly every screen',
  },
  {
    className: 'button danger',
    label: 'Clear saved data',
    purpose: 'Deletes something for good. Always asks first.',
    where: 'Saved data, in the menu',
  },
  {
    className: 'button text how',
    label: 'New here? See how it works',
    purpose: 'A lighter link, for something only new players need.',
    where: 'Before a game',
  },
  {
    className: 'button text',
    label: 'Back to home',
    icon: 'LeftIcon',
    purpose: 'Looks like a link. For leaving, and for actions few people need.',
    where: 'The end of most screens',
  },
  {
    className: 'button added',
    label: 'Like this deck',
    icon: 'LikeIcon',
    purpose: 'A button whose action is done. Pressing it again takes that back.',
    where: 'Liking a daily deck on its own page',
  },
  {
    className: 'small-button',
    label: 'View',
    purpose: 'An action on one row of a list.',
    where: 'Stats, the store and the lobby',
  },
  {
    className: 'small-button',
    label: 'Not available',
    purpose: 'A small button that can’t be used yet.',
    where: 'The store',
    disabled: true,
  },
  {
    className: 'header-button',
    label: 'Got it',
    purpose: 'Any other button in the header. The coin button has a symbol and a number.',
    where: 'The header, and the try-out',
  },
  {
    className: 'header-button symbol',
    label: 'Menu',
    icon: 'MenuIcon',
    purpose: 'Only a symbol, with its name for screen readers and under the mouse.',
    where: 'The header: sound, theme and menu',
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
    icon: 'QuitIcon',
    purpose: 'Leaves a game. Only the border is tinted red, because plain red means a wrong answer.',
    where: 'The header while playing, alone or live',
  },
]

export const FIELDS: readonly { label: string; value: string; purpose: string; invalid?: boolean }[] = [
  { label: 'Text field', value: 'Alex', purpose: 'Every text field and list to choose from. As high as a button, so the two line up.' },
  { label: 'Wrong value', value: 'K7P', purpose: 'A value that can’t be right. Always with words below that say why.', invalid: true },
]

export const TEXT_STYLES: readonly { className: string; sample: string; purpose: string }[] = [
  { className: 'title', sample: 'Daily decks', purpose: 'The heading of a screen.' },
  { className: 'lead', sample: 'Ten numbers with no time limit.', purpose: 'One or two sentences below the title, centred.' },
  { className: 'quiet', sample: '10 new numbers, same for everyone', purpose: 'Text that matters less, at the size around it.' },
  { className: 'accent', sample: '×1.3', purpose: 'A few characters to notice.' },
]

/** Icons are always next to words, or on a button with a label for screen readers. */
export const ICON_PURPOSES: Record<keyof typeof icons, string> = {
  CheckIcon: 'Right, done or chosen',
  CrossIcon: 'Wrong, failed or remove',
  LeftIcon: 'Back',
  HomeIcon: 'The home screen',
  DeckIcon: 'Daily decks',
  HelpIcon: 'How it works, or what symbols mean',
  StatsIcon: 'Stats',
  FriendsIcon: 'Play with friends',
  EndlessIcon: 'Endless',
  DuelIcon: 'Duel',
  StarIcon: 'Stars on GitHub',
  LikeIcon: 'Like a daily deck, or how many do. Filled in if the player does',
  FinishedIcon: 'How many played a daily deck. Filled in if the player did',
  SoundIcon: 'Sound on or off, or a sound to listen to',
  ThemeIcon: 'Light or dark mode, or a theme in its own colours',
  CoinIcon: 'The player’s coins, or a price in the store',
  ReplayIcon: 'Play again',
  ShareIcon: 'Share a deck, a score or a lobby',
  MenuIcon: 'The menu, with the language and more pages',
  LanguageIcon: 'The number language, in the menu',
  InfoIcon: 'About, in the menu',
  NewsIcon: 'What’s new, in the menu',
  PrivacyIcon: 'Privacy, in the menu',
  DataIcon: 'Saved data, in the menu',
  ReportIcon: 'Report an issue, in the menu',
  CodeIcon: 'The code on GitHub, in the menu',
  GamepadIcon: 'The publisher, in the menu',
  QuitIcon: 'Quit a game',
}
