import type { SVGProps } from 'react'

// Small hand-rolled icon set (no external icon library dependency).
// Keeping these inline avoids relying on a font/CDN in an offline environment.

export type IconProps = SVGProps<SVGSVGElement>

function base(children: React.ReactNode, props: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      width={20}
      height={20}
      {...props}
    >
      {children}
    </svg>
  )
}

export const HomeIcon = (props: IconProps) =>
  base(
    <>
      <path d="M3 11.5 12 4l9 7.5" />
      <path d="M5.5 10v9a1 1 0 0 0 1 1H10v-5.5a1 1 0 0 1 1-1h2a1 1 0 0 1 1 1V20h3.5a1 1 0 0 0 1-1v-9" />
    </>,
    props,
  )

export const SearchIcon = (props: IconProps) =>
  base(
    <>
      <circle cx="11" cy="11" r="7" />
      <path d="m20 20-3.2-3.2" />
    </>,
    props,
  )

export const BriefcaseIcon = (props: IconProps) =>
  base(
    <>
      <rect x="3" y="7.5" width="18" height="12" rx="2" />
      <path d="M8 7.5V6a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v1.5" />
      <path d="M3 12.5h18" />
    </>,
    props,
  )

export const MessageIcon = (props: IconProps) =>
  base(<path d="M4 5h16v11H8l-4 4V5Z" />, props)

export const HeartIcon = (props: IconProps) =>
  base(
    <path d="M12 20s-7-4.4-9.5-8.8C1 8 2.4 5 5.6 5c1.9 0 3.3 1 4.4 2.6C11.1 6 12.5 5 14.4 5c3.2 0 4.6 3 4.1 6.2C16 15.6 12 20 12 20Z" />,
    props,
  )

export const UserIcon = (props: IconProps) =>
  base(
    <>
      <circle cx="12" cy="8" r="3.6" />
      <path d="M4.5 20c1.4-3.8 4.4-5.8 7.5-5.8s6.1 2 7.5 5.8" />
    </>,
    props,
  )

export const BellIcon = (props: IconProps) =>
  base(
    <>
      <path d="M6 9a6 6 0 1 1 12 0c0 4 1.5 5.5 1.5 5.5H4.5S6 13 6 9Z" />
      <path d="M10 18.5a2 2 0 0 0 4 0" />
    </>,
    props,
  )

export const ChevronLeftIcon = (props: IconProps) => base(<path d="m15 6-6 6 6 6" />, props)
export const ChevronRightIcon = (props: IconProps) => base(<path d="m9 6 6 6-6 6" />, props)

export const CheckIcon = (props: IconProps) => base(<path d="m5 12 5 5 9-9" />, props)

export const CloseIcon = (props: IconProps) =>
  base(
    <>
      <path d="m6 6 12 12" />
      <path d="m18 6-12 12" />
    </>,
    props,
  )

export const FilterIcon = (props: IconProps) =>
  base(<path d="M4 6h16M7 12h10M10 18h4" />, props)

export const LockIcon = (props: IconProps) =>
  base(
    <>
      <rect x="5" y="11" width="14" height="9" rx="2" />
      <path d="M8 11V7.5a4 4 0 0 1 8 0V11" />
    </>,
    props,
  )

export const MapPinIcon = (props: IconProps) =>
  base(
    <>
      <path d="M12 21s-6.5-5.6-6.5-11A6.5 6.5 0 0 1 18.5 10c0 5.4-6.5 11-6.5 11Z" />
      <circle cx="12" cy="10" r="2.2" />
    </>,
    props,
  )

export const MenuIcon = (props: IconProps) => base(<path d="M4 6h16M4 12h16M4 18h16" />, props)

export const StarIcon = (props: IconProps) =>
  base(
    <path d="m12 3.5 2.6 5.5 6 .7-4.4 4.1 1.2 6-5.4-3-5.4 3 1.2-6-4.4-4.1 6-.7 2.6-5.5Z" />,
    props,
  )
