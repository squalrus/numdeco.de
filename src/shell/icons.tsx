import type { ReactNode } from 'react'
import { ENDLESS_PATH } from './endlessPath'

interface IconProps {
  size?: number
}

function Icon({ size = 16, box = 24, children }: IconProps & { box?: number; children: ReactNode }) {
  return (
    <svg
      className="icon"
      width={size}
      height={size}
      viewBox={`0 0 ${box} ${box}`}
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      aria-hidden="true"
    >
      {children}
    </svg>
  )
}

export const CheckIcon = ({ size }: IconProps) => (
  <Icon size={size} box={16}>
    <path d="M2 8.5l4 4 8-9" strokeWidth="2.5" />
  </Icon>
)

export const CrossIcon = ({ size }: IconProps) => (
  <Icon size={size} box={16}>
    <path d="M3 3l10 10M13 3L3 13" strokeWidth="2.5" />
  </Icon>
)

export const LeftIcon = ({ size = 18 }: IconProps) => (
  <Icon size={size}>
    <path d="M15 5l-7 7 7 7" />
  </Icon>
)

export const HomeIcon = ({ size = 22 }: IconProps) => (
  <Icon size={size}>
    <path d="M4 11l8-7 8 7M6 10v10h12V10" />
  </Icon>
)

export const DeckIcon = ({ size = 20 }: IconProps) => (
  <Icon size={size}>
    <rect x="8" y="4" width="12" height="16" rx="1" />
    <path d="M4 7v11" />
  </Icon>
)

export const HelpIcon = ({ size = 20 }: IconProps) => (
  <Icon size={size}>
    <circle cx="12" cy="12" r="9" />
    <path d="M9 9.5a3 3 0 1 1 4.2 2.75c-.8.35-1.2.9-1.2 1.75M12 15.5v2" />
  </Icon>
)

export const StatsIcon = ({ size = 20 }: IconProps) => (
  <Icon size={size}>
    <path d="M4 20h16M6 20v-7h3v7M10.5 20V5h3v15M15 20V9h3v11" />
  </Icon>
)

export const FriendsIcon = ({ size = 20 }: IconProps) => (
  <Icon size={size}>
    <circle cx="9" cy="8" r="3.5" />
    <path d="M2.5 20a6.5 6.5 0 0 1 13 0M15.5 4.8a3.5 3.5 0 0 1 0 6.4M18 14.2a6.5 6.5 0 0 1 3.5 5.8" />
  </Icon>
)

export const EndlessIcon = ({ size = 38 }: IconProps) => (
  <Icon size={size}>
    <path d={ENDLESS_PATH} />
  </Icon>
)

/** Two crossed swords. */
export const DuelIcon = ({ size = 38 }: IconProps) => (
  <Icon size={size}>
    <path d="M4 4l12.5 12.5M20 4L7.5 16.5M12.5 18.5l6-6M5.5 12.5l6 6M16.5 16.5L20 20M7.5 16.5L4 20" />
  </Icon>
)

export const StarIcon = ({ size }: IconProps) => (
  <Icon size={size}>
    <path d="M12 3l2.7 5.8 6.3.8-4.6 4.4 1.2 6.2L12 17.1l-5.6 3.1 1.2-6.2L3 9.6l6.3-.8z" />
  </Icon>
)

/** Filled in once the player likes it. */
export const LikeIcon = ({ size, on = false }: IconProps & { on?: boolean }) => (
  <Icon size={size}>
    <path d="M4 11h4v9H4zM8 11l4-8c1.7 0 2.5 1 2.5 2.5V9H20l-1.5 11H8" fill={on ? 'currentColor' : 'none'} />
  </Icon>
)

/**
 * A tick in a circle, so it isn't taken for the plain one, which says that something is right or done.
 * Filled in once the player has played it.
 */
export const FinishedIcon = ({ size, on = false }: IconProps & { on?: boolean }) => (
  <Icon size={size}>
    <circle cx="12" cy="12" r="9" fill={on ? 'currentColor' : 'none'} />
    <path d="M7.5 12.5l3 3 6-7" stroke={on ? 'var(--surface)' : undefined} />
  </Icon>
)

export const SoundIcon = ({ size = 20, on }: IconProps & { on: boolean }) => (
  <Icon size={size}>
    <path d="M4 9h4l5-4v14l-5-4H4z" />
    <path d={on ? 'M16.5 9a4 4 0 0 1 0 6M19 6.5a8 8 0 0 1 0 11' : 'M16 9.5l5 5M21 9.5l-5 5'} />
  </Icon>
)

/** Half dark, half light. */
export const ThemeIcon = ({ size = 22 }: IconProps) => (
  <Icon size={size}>
    <circle cx="12" cy="12" r="9" />
    <path d="M12 3a9 9 0 0 1 0 18z" fill="currentColor" stroke="none" />
  </Icon>
)

/** A coin with ¤, the sign for any currency. A digit would look like part of the count beside it. */
export const CoinIcon = ({ size = 20 }: IconProps) => (
  <Icon size={size}>
    <circle cx="12" cy="12" r="10" />
    <circle cx="12" cy="12" r="3" />
    <path d="M7.5 7.5L9.9 9.9M16.5 7.5L14.1 9.9M7.5 16.5L9.9 14.1M16.5 16.5L14.1 14.1" />
  </Icon>
)

export const ReplayIcon = ({ size = 18 }: IconProps) => (
  <Icon size={size}>
    <path d="M20 12a8 8 0 1 1-2.3-5.7L20 8.5M20 4v4.5h-4.5" />
  </Icon>
)

export const ShareIcon = ({ size = 18 }: IconProps) => (
  <Icon size={size}>
    <circle cx="6" cy="12" r="2.5" />
    <circle cx="17.5" cy="5.5" r="2.5" />
    <circle cx="17.5" cy="18.5" r="2.5" />
    <path d="M8.2 10.8l7.1-4M8.2 13.2l7.1 4" />
  </Icon>
)

export const MenuIcon = ({ size = 20 }: IconProps) => (
  <Icon size={size}>
    <path d="M4 6h16M4 12h16M4 18h16" />
  </Icon>
)

/** A globe. */
export const LanguageIcon = ({ size = 20 }: IconProps) => (
  <Icon size={size}>
    <circle cx="12" cy="12" r="9" />
    <path d="M3 12h18M12 3c-5 5-5 13 0 18M12 3c5 5 5 13 0 18" />
  </Icon>
)

export const InfoIcon = ({ size = 20 }: IconProps) => (
  <Icon size={size}>
    <circle cx="12" cy="12" r="9" />
    <path d="M12 11v6M12 7v2" />
  </Icon>
)

/** A sparkle. */
export const NewsIcon = ({ size = 20 }: IconProps) => (
  <Icon size={size}>
    <path d="M12 3l2.2 6.8L21 12l-6.8 2.2L12 21l-2.2-6.8L3 12l6.8-2.2z" />
  </Icon>
)

/** A padlock. */
export const PrivacyIcon = ({ size = 20 }: IconProps) => (
  <Icon size={size}>
    <rect x="5" y="11" width="14" height="9" rx="1" />
    <path d="M8 11V8a4 4 0 0 1 8 0v3" />
  </Icon>
)

/** A cylinder, the usual sign for stored data. */
export const DataIcon = ({ size = 20 }: IconProps) => (
  <Icon size={size}>
    <ellipse cx="12" cy="6" rx="7" ry="3" />
    <path d="M5 6v12c0 1.7 3.1 3 7 3s7-1.3 7-3V6M5 12c0 1.7 3.1 3 7 3s7-1.3 7-3" />
  </Icon>
)

/** A flag. */
export const ReportIcon = ({ size = 20 }: IconProps) => (
  <Icon size={size}>
    <path d="M5 21V4h13l-3 4.5 3 4.5H5" />
  </Icon>
)

export const CodeIcon = ({ size = 20 }: IconProps) => (
  <Icon size={size}>
    <path d="M8 7l-5 5 5 5M16 7l5 5-5 5M13.5 5l-3 14" />
  </Icon>
)

export const GamepadIcon = ({ size = 20 }: IconProps) => (
  <Icon size={size}>
    <rect x="2.5" y="7" width="19" height="11" rx="4" />
    <path d="M8 10v5M5.5 12.5h5M15 14h2M16.5 11h2" />
  </Icon>
)

export const QuitIcon = ({ size }: IconProps) => (
  <Icon size={size}>
    <path d="M10 4H5v16h5M10 12h10M16 8l4 4-4 4" />
  </Icon>
)
