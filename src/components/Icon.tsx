import type { ReactNode, SVGProps } from 'react';

export type IconName =
  | 'bolt'
  | 'brain'
  | 'arrowRight'
  | 'check'
  | 'close'
  | 'menu'
  | 'sun'
  | 'moon'
  | 'monitor'
  | 'play'
  | 'sparkle'
  | 'target'
  | 'chart'
  | 'book'
  | 'settings'
  | 'clock'
  | 'flame'
  | 'trophy'
  | 'grid'
  | 'search'
  | 'sequence'
  | 'letters'
  | 'code'
  | 'calculator'
  | 'cube'
  | 'shapes'
  | 'link'
  | 'compass'
  | 'users'
  | 'quote'
  | 'bars'
  | 'puzzle'
  | 'refresh'
  | 'shield'
  | 'mail'
  | 'layers'
  | 'soundOn'
  | 'soundOff'
  | 'trash'
  | 'chevronDown'
  | 'info'
  | 'lock'
  | 'home';

const paths: Record<IconName, ReactNode> = {
  bolt: <path d="M13 2 5 13.5h5.2L9 22l8.5-12h-5.2L13 2Z" fill="currentColor" stroke="none" />,
  brain: (
    <>
      <path d="M9.5 3A3.5 3.5 0 0 0 6 6.5v.3A3.5 3.5 0 0 0 4 13a3.5 3.5 0 0 0 2.6 5.1A3 3 0 0 0 12 20V4a3 3 0 0 0-2.5-1Z" />
      <path d="M14.5 3A3.5 3.5 0 0 1 18 6.5v.3A3.5 3.5 0 0 1 20 13a3.5 3.5 0 0 1-2.6 5.1A3 3 0 0 1 12 20V4a3 3 0 0 1 2.5-1Z" />
      <path d="M8 9h2M8 14h2M14 9h2M14 14h2" />
    </>
  ),
  arrowRight: (
    <>
      <path d="M4 12h15" />
      <path d="m13 6 6 6-6 6" />
    </>
  ),
  check: <path d="m20 6.5-11 11-5-5" />,
  close: (
    <>
      <path d="m6 6 12 12" />
      <path d="M18 6 6 18" />
    </>
  ),
  menu: (
    <>
      <path d="M4 7h16" />
      <path d="M4 12h16" />
      <path d="M4 17h16" />
    </>
  ),
  sun: (
    <>
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M19.1 4.9l-1.4 1.4M6.3 17.7l-1.4 1.4" />
    </>
  ),
  moon: <path d="M21 12.8A9 9 0 1 1 11.2 3 7 7 0 0 0 21 12.8Z" />,
  monitor: (
    <>
      <rect x="3" y="4" width="18" height="12" rx="2" />
      <path d="M8 20h8M12 16v4" />
    </>
  ),
  play: <path d="M8 5.5v13l11-6.5-11-6.5Z" fill="currentColor" stroke="none" />,
  sparkle: (
    <path
      d="m12 2 2 6.2L20 12l-6 3.8L12 22l-2-6.2L4 12l6-3.8L12 2Z"
      fill="currentColor"
      stroke="none"
    />
  ),
  target: (
    <>
      <circle cx="12" cy="12" r="8" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="12" cy="12" r="0.6" fill="currentColor" />
    </>
  ),
  chart: (
    <>
      <path d="M4 20V10M10 20V4M16 20v-7M22 20V7" />
    </>
  ),
  book: (
    <>
      <path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15H6.5A2.5 2.5 0 0 0 4 20.5v-15Z" />
      <path d="M20 18v3H6.5A2.5 2.5 0 0 1 4 18.5" />
    </>
  ),
  settings: (
    <>
      <circle cx="12" cy="12" r="3.2" />
      <path d="M19.4 15a1.7 1.7 0 0 0 .34 1.87l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.7 1.7 0 0 0-1.87-.34 1.7 1.7 0 0 0-1 1.55V21a2 2 0 1 1-4 0v-.09a1.7 1.7 0 0 0-1.1-1.55 1.7 1.7 0 0 0-1.88.34l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06A1.7 1.7 0 0 0 4.6 15a1.7 1.7 0 0 0-1.55-1H3a2 2 0 1 1 0-4h.09A1.7 1.7 0 0 0 4.6 8.9a1.7 1.7 0 0 0-.34-1.87l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.7 1.7 0 0 0 1.87.34H9a1.7 1.7 0 0 0 1-1.55V3a2 2 0 1 1 4 0v.09a1.7 1.7 0 0 0 1 1.55 1.7 1.7 0 0 0 1.87-.34l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.7 1.7 0 0 0-.34 1.87V9a1.7 1.7 0 0 0 1.55 1H21a2 2 0 1 1 0 4h-.09a1.7 1.7 0 0 0-1.55 1Z" />
    </>
  ),
  clock: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7v5l3.2 2" />
    </>
  ),
  flame: (
    <path d="M12 22c4 0 7-2.8 7-6.6 0-3.4-2.2-5.7-3.6-7.3-.8-.9-1.7-2-2.2-3.6-.1-.5-.7-.7-1.1-.4C9.4 6.2 5 9.5 5 15.2 5 19.4 8 22 12 22Z" />
  ),
  trophy: (
    <>
      <path d="M8 3h8v5a4 4 0 0 1-8 0V3Z" />
      <path d="M8 5H4.5v1.5A3.5 3.5 0 0 0 8 10M16 5h3.5v1.5A3.5 3.5 0 0 1 16 10" />
      <path d="M12 12v5M9 21h6M10 17h4v4h-4z" />
    </>
  ),
  grid: (
    <>
      <rect x="3" y="3" width="7" height="7" rx="1.5" />
      <rect x="14" y="3" width="7" height="7" rx="1.5" />
      <rect x="3" y="14" width="7" height="7" rx="1.5" />
      <rect x="14" y="14" width="7" height="7" rx="1.5" />
    </>
  ),
  search: (
    <>
      <circle cx="11" cy="11" r="7" />
      <path d="m16.5 16.5 4 4" />
    </>
  ),
  sequence: (
    <>
      <path d="M4 12h3l2-6 3 12 2-6h6" />
      <circle cx="4" cy="12" r="1" fill="currentColor" />
      <circle cx="20" cy="12" r="1" fill="currentColor" />
    </>
  ),
  letters: (
    <>
      <path d="M5 19 9.5 5 14 19" />
      <path d="M6.8 14h5.4" />
      <path d="M18 19V9h2a2 2 0 0 1 0 4h-2M18 13h2.4a2 2 0 0 1 0 4H18" />
    </>
  ),
  code: (
    <>
      <path d="m8 8-4 4 4 4M16 8l4 4-4 4M13.5 5l-3 14" />
    </>
  ),
  calculator: (
    <>
      <rect x="5" y="2.5" width="14" height="19" rx="2.5" />
      <path d="M8 6h8v3H8zM8 13h.01M12 13h.01M16 13h.01M8 17h.01M12 17h.01M16 17h.01" />
    </>
  ),
  cube: (
    <>
      <path d="m12 2 8.5 4.8v10.4L12 22l-8.5-4.8V6.8L12 2Z" />
      <path d="m3.5 6.8 8.5 4.9 8.5-4.9M12 11.7V22" />
    </>
  ),
  shapes: (
    <>
      <path d="M3 20.5 8.5 10l5.5 10.5H3Z" />
      <circle cx="17.5" cy="7.5" r="4.5" />
    </>
  ),
  link: (
    <>
      <path d="M10.5 13.5a4.5 4.5 0 0 0 6.4 0l2-2a4.5 4.5 0 0 0-6.4-6.4L11.2 6.4" />
      <path d="M13.5 10.5a4.5 4.5 0 0 0-6.4 0l-2 2a4.5 4.5 0 0 0 6.4 6.4l1.3-1.3" />
    </>
  ),
  compass: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="m15.5 8.5-2 5-4 2 2-5 4-2Z" />
    </>
  ),
  users: (
    <>
      <circle cx="9" cy="8" r="3.5" />
      <path d="M2.5 20a6.5 6.5 0 0 1 13 0" />
      <path d="M16 5a3.5 3.5 0 0 1 0 7M18.5 14.5A6.5 6.5 0 0 1 21.5 20" />
    </>
  ),
  quote: (
    <>
      <path d="M9.5 6H5v5h4.5v3c0 2.5-1.5 4-4 4.5" />
      <path d="M19.5 6H15v5h4.5v3c0 2.5-1.5 4-4 4.5" />
    </>
  ),
  bars: (
    <>
      <path d="M4 20V12M9.5 20V4M15 20v-9M20.5 20V7" />
    </>
  ),
  puzzle: (
    <path d="M10 3a2 2 0 0 1 4 0v1h3.5a1.5 1.5 0 0 1 1.5 1.5V9h1a2 2 0 1 1 0 4h-1v3.5a1.5 1.5 0 0 1-1.5 1.5H15v1a2 2 0 1 1-4 0v-1H7.5A1.5 1.5 0 0 1 6 16.5V13H5a2 2 0 1 1 0-4h1V5.5A1.5 1.5 0 0 1 7.5 4H10V3Z" />
  ),
  refresh: (
    <>
      <path d="M20 11a8 8 0 1 0-2.3 6.3" />
      <path d="M20 4v7h-7" />
    </>
  ),
  shield: (
    <>
      <path d="m12 2.5 8 3v6c0 5-3.4 8.2-8 10-4.6-1.8-8-5-8-10v-6l8-3Z" />
      <path d="m8.5 12 2.5 2.5 4.5-5" />
    </>
  ),
  mail: (
    <>
      <rect x="3" y="5" width="18" height="14" rx="2" />
      <path d="m4 7 8 6 8-6" />
    </>
  ),
  layers: (
    <>
      <path d="m12 3 9 5-9 5-9-5 9-5Z" />
      <path d="m3 12 9 5 9-5M3 16l9 5 9-5" />
    </>
  ),
  soundOn: (
    <>
      <path d="M4 9v6h4l5 4V5L8 9H4Z" />
      <path d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8 8 0 0 1 0 12" />
    </>
  ),
  soundOff: (
    <>
      <path d="M4 9v6h4l5 4V5L8 9H4Z" />
      <path d="m16 9 5 6M21 9l-5 6" />
    </>
  ),
  trash: (
    <>
      <path d="M4 7h16M9 3h6l1 4H8l1-4ZM6 7l1 14h10l1-14" />
      <path d="M10 11v6M14 11v6" />
    </>
  ),
  chevronDown: <path d="m6 9 6 6 6-6" />,
  info: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 11v6M12 7.5h.01" />
    </>
  ),
  lock: (
    <>
      <rect x="4" y="10" width="16" height="11" rx="2.5" />
      <path d="M8 10V7a4 4 0 0 1 8 0v3M12 14v3" />
    </>
  ),
  home: (
    <>
      <path d="M3 11 12 3l9 8" />
      <path d="M5 10v10h14V10M9.5 20v-6h5v6" />
    </>
  ),
};

interface IconProps extends SVGProps<SVGSVGElement> {
  name: IconName;
  size?: number;
}

export function Icon({ name, size = 24, ...rest }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      {...rest}
    >
      {paths[name]}
    </svg>
  );
}
