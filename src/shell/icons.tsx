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

export const StarIcon = ({ size }: IconProps) => (
  <Icon size={size}>
    <path d="M12 3l2.7 5.8 6.3.8-4.6 4.4 1.2 6.2L12 17.1l-5.6 3.1 1.2-6.2L3 9.6l6.3-.8z" />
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
