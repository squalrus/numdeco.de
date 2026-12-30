import type { ReactNode } from 'react'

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

export const CopyIcon = ({ size = 14 }: IconProps) => (
  <Icon size={size}>
    <path d="M9 9h11v11H9zM15 9V4H4v11h5" />
  </Icon>
)

export const DownIcon = ({ size }: IconProps) => (
  <Icon size={size}>
    <path d="M6 9l6 6 6-6" />
  </Icon>
)

export const UpIcon = ({ size }: IconProps) => (
  <Icon size={size}>
    <path d="M6 15l6-6 6 6" />
  </Icon>
)

export const LeftIcon = ({ size = 18 }: IconProps) => (
  <Icon size={size}>
    <path d="M15 5l-7 7 7 7" />
  </Icon>
)

export const RightIcon = ({ size = 18 }: IconProps) => (
  <Icon size={size}>
    <path d="M9 5l7 7-7 7" />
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
    <path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.7.4-1 .9-1 1.7M12 17h.01" />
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
    <path d="M12 12c-2-2.7-3.5-4-5.5-4a4 4 0 0 0 0 8c2 0 3.5-1.3 5.5-4zm0 0c2 2.7 3.5 4 5.5 4a4 4 0 0 0 0-8c-2 0-3.5 1.3-5.5 4z" />
  </Icon>
)

export const StarIcon = ({ size }: IconProps) => (
  <Icon size={size}>
    <path d="M12 3l2.7 5.8 6.3.8-4.6 4.4 1.2 6.2L12 17.1l-5.6 3.1 1.2-6.2L3 9.6l6.3-.8z" />
  </Icon>
)

export const LikeIcon = ({ size }: IconProps) => (
  <Icon size={size}>
    <path d="M4 11h4v9H4zM8 11l4-8c1.7 0 2.5 1 2.5 2.5V9H20l-1.5 11H8" />
  </Icon>
)

export const SoundIcon = ({ size = 20, on }: IconProps & { on: boolean }) => (
  <Icon size={size}>
    <path d="M4 9h4l5-4v14l-5-4H4z" />
    <path d={on ? 'M16.5 9a4 4 0 0 1 0 6M19 6.5a8 8 0 0 1 0 11' : 'M16 9.5l5 5M21 9.5l-5 5'} />
  </Icon>
)

export const ClockIcon = ({ size = 20 }: IconProps) => (
  <Icon size={size}>
    <circle cx="12" cy="12" r="9" />
    <path d="M12 7v5l3 2" />
  </Icon>
)

/** Half dark, half light. */
export const ThemeIcon = ({ size = 22 }: IconProps) => (
  <Icon size={size}>
    <circle cx="12" cy="12" r="9" />
    <path d="M12 3a9 9 0 0 1 0 18z" fill="currentColor" stroke="none" />
  </Icon>
)

/** A 1 on a coin, because one game earns one. */
export const CoinIcon = ({ size = 20 }: IconProps) => (
  <Icon size={size}>
    <circle cx="12" cy="12" r="9" />
    <path d="M9.5 9.5L12.5 7.5V16.5" />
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

export const SaveIcon = ({ size }: IconProps) => (
  <Icon size={size}>
    <path d="M6 4h12v16l-6-4.5L6 20z" />
  </Icon>
)

export const QuitIcon = ({ size }: IconProps) => (
  <Icon size={size}>
    <path d="M10 4H5v16h5M10 12h10M16 8l4 4-4 4" />
  </Icon>
)
