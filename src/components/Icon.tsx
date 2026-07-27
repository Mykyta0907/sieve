import type { ReactNode, SVGProps } from 'react'

/**
 * One hand-rolled icon set. Uniform 24px grid, 1.75 stroke, round caps — mixing
 * in a second library is the fastest way to make a product UI feel assembled
 * rather than designed.
 */

export type IconName =
  | 'check'
  | 'dash'
  | 'close'
  | 'alert'
  | 'clock'
  | 'spinner'
  | 'inbox'
  | 'user'
  | 'file'
  | 'chart'
  | 'arrowLeft'
  | 'external'
  | 'plus'
  | 'trash'
  | 'sun'
  | 'moon'
  | 'chevron'
  | 'refresh'
  | 'signal'
  | 'filter'
  | 'edit'

const paths: Record<IconName, ReactNode> = {
  check: <path d="M4.5 12.5 9.5 17.5 19.5 6.5" />,
  dash: <path d="M6 12h12" />,
  close: <path d="M6 6l12 12M18 6L6 18" />,
  alert: (
    <>
      <path d="M12 4.5 21 19.5H3L12 4.5Z" />
      <path d="M12 10v4" />
      <path d="M12 17h.01" />
    </>
  ),
  clock: (
    <>
      <circle cx="12" cy="12" r="8.25" />
      <path d="M12 7.5V12l3 2" />
    </>
  ),
  spinner: <path d="M12 3.75a8.25 8.25 0 1 1-8.25 8.25" />,
  inbox: (
    <>
      <path d="M3.75 13.5h4.2l1.35 2.55h5.4l1.35-2.55h4.2" />
      <path d="M5.7 4.5h12.6l1.95 9v4.35a1.65 1.65 0 0 1-1.65 1.65H5.4a1.65 1.65 0 0 1-1.65-1.65V13.5l1.95-9Z" />
    </>
  ),
  user: (
    <>
      <circle cx="12" cy="8.25" r="3.75" />
      <path d="M4.5 20.25a7.5 7.5 0 0 1 15 0" />
    </>
  ),
  file: (
    <>
      <path d="M13.5 3.75H6.75A1.5 1.5 0 0 0 5.25 5.25v13.5a1.5 1.5 0 0 0 1.5 1.5h10.5a1.5 1.5 0 0 0 1.5-1.5V9l-5.25-5.25Z" />
      <path d="M13.5 3.75V9h5.25" />
      <path d="M9 13.5h6M9 16.5h4.5" />
    </>
  ),
  chart: (
    <>
      <path d="M4.5 19.5h15" />
      <path d="M7.5 19.5V11" />
      <path d="M12 19.5V5.25" />
      <path d="M16.5 19.5v-5.25" />
    </>
  ),
  arrowLeft: <path d="M19 12H5m0 0 6-6m-6 6 6 6" />,
  external: (
    <>
      <path d="M14.25 4.5h5.25v5.25" />
      <path d="M19.5 4.5 11.25 12.75" />
      <path d="M18 14.25v4.5a1.5 1.5 0 0 1-1.5 1.5h-11.25a1.5 1.5 0 0 1-1.5-1.5V7.5A1.5 1.5 0 0 1 5.25 6h4.5" />
    </>
  ),
  plus: <path d="M12 5.25v13.5M5.25 12h13.5" />,
  trash: (
    <>
      <path d="M4.5 6.75h15" />
      <path d="M9.75 6.75V5.25a1.5 1.5 0 0 1 1.5-1.5h1.5a1.5 1.5 0 0 1 1.5 1.5v1.5" />
      <path d="M6.75 6.75 7.5 19.5a1.5 1.5 0 0 0 1.5 1.35h6a1.5 1.5 0 0 0 1.5-1.35l.75-12.75" />
    </>
  ),
  sun: (
    <>
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2.75v2M12 19.25v2M4.4 4.4l1.4 1.4M18.2 18.2l1.4 1.4M2.75 12h2M19.25 12h2M4.4 19.6l1.4-1.4M18.2 5.8l1.4-1.4" />
    </>
  ),
  moon: <path d="M20 14.4A8.4 8.4 0 0 1 9.6 4a8.4 8.4 0 1 0 10.4 10.4Z" />,
  chevron: <path d="m6.75 9.75 5.25 5.25 5.25-5.25" />,
  refresh: (
    <>
      <path d="M19.5 12a7.5 7.5 0 0 1-13.2 4.85" />
      <path d="M4.5 12a7.5 7.5 0 0 1 13.2-4.85" />
      <path d="M17.7 3.75v3.6h-3.6M6.3 20.25v-3.6h3.6" />
    </>
  ),
  signal: (
    <>
      <path d="M5.4 9.3a9.3 9.3 0 0 1 13.2 0" />
      <path d="M8.2 12.4a5.4 5.4 0 0 1 7.6 0" />
      <circle cx="12" cy="16.5" r="1.4" fill="currentColor" stroke="none" />
    </>
  ),
  filter: <path d="M4.5 6h15l-5.7 6.75v5.4l-3.6 2.1v-7.5L4.5 6Z" />,
  edit: (
    <>
      <path d="M4.5 19.5h4.05L19.2 8.85a1.9 1.9 0 0 0 0-2.7l-1.35-1.35a1.9 1.9 0 0 0-2.7 0L4.5 15.45v4.05Z" />
      <path d="m14.25 6.75 3 3" />
    </>
  ),
}

interface IconProps extends Omit<SVGProps<SVGSVGElement>, 'name'> {
  name: IconName
  size?: number
}

export function Icon({ name, size = 16, ...rest }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.75}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      {...rest}
    >
      {paths[name]}
    </svg>
  )
}
