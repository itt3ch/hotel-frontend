import type { SVGProps } from 'react'

/**
 * Реєстр іконок (ключ → SVG-контур). Ключі зручностей з API (`wifi`, `tv`, ...)
 * напряму відображаються на іконки; невідомий ключ отримує запасну іконку.
 */
const PATHS: Record<string, string> = {
  wifi: 'M2 8.8a15 15 0 0 1 20 0M5 12.6a10 10 0 0 1 14 0M8.5 16.3a5 5 0 0 1 7 0M12 20h.01',
  tv: 'M3 6h18v11H3zM8 21h8M12 17v4',
  ac: 'M3 5h18v7H3zM6 9h12M7 15l-1 3M12 15v4M17 15l1 3',
  minibar: 'M6 2h12v20H6zM6 9h12M9 5v2M9 12v3',
  balcony: 'M4 21V10a8 8 0 0 1 16 0v11M2 21h20M8 21v-6M12 21v-6M16 21v-6M4 15h16',
  jacuzzi: 'M3 12h18v3a5 5 0 0 1-5 5H8a5 5 0 0 1-5-5zM6 12V5a2 2 0 0 1 4 0M7 20l-1 2M17 20l1 2',
  safe: 'M4 4h16v15H4zM6 19v2M18 19v2M12 11.5m-3 0a3 3 0 1 0 6 0a3 3 0 1 0-6 0M15 8l1-1',
  kitchen: 'M5 3v8a3 3 0 0 0 6 0V3M8 3v18M16 21V3c2.5 1 4 4 4 8h-4',
  parking: 'M5 3h14v18H5zM9 17V7h4a3 3 0 0 1 0 6H9',
  coffee: 'M4 8h13v5a6 6 0 0 1-6 6h-1a6 6 0 0 1-6-6zM17 9h1a3 3 0 0 1 0 6h-1M8 2v3M12 2v3',
  bath: 'M4 12h16v3a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5zM6 12V5a2 2 0 0 1 4 0',
  pet: 'M5 11a2 2 0 1 0 0-.01M9 7a2 2 0 1 0 0-.01M15 7a2 2 0 1 0 0-.01M19 11a2 2 0 1 0 0-.01M8 17a4 4 0 0 1 8 0c0 2-2 3-4 3s-4-1-4-3',
  meal: 'M4 3v7a3 3 0 0 0 6 0V3M7 3v18M14 3h3a3 3 0 0 1 3 3v6h-6zM17 12v9',
  car: 'M3 13l2-6h14l2 6v5H3zM3 13h18M7 18v2M17 18v2M7 15.5h.01M17 15.5h.01',
  spa: 'M12 21c-4 0-8-3-8-8 3 0 6 1.5 8 4 2-2.5 5-4 8-4 0 5-4 8-8 8zM12 17c-2-3-2-7 0-11 2 4 2 8 0 11z',
  sparkle: 'M12 3l2 6 6 2-6 2-2 6-2-6-6-2 6-2z',
  users: 'M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM2 21a7 7 0 0 1 14 0M16 3.5a4 4 0 0 1 0 7M22 21a7 7 0 0 0-4-6.3',
  user: 'M12 12a5 5 0 1 0 0-10 5 5 0 0 0 0 10zM3 22a9 9 0 0 1 18 0',
  calendar: 'M3 5h18v16H3zM3 10h18M8 3v4M16 3v4',
  search: 'M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM21 21l-5-5',
  bed: 'M3 18V6M3 13h18v5M21 18v-3a4 4 0 0 0-4-4h-7v2M7 11a2 2 0 1 0 0-.01',
  area: 'M4 4h16v16H4zM4 9h5V4M20 15h-5v5',
  floor: 'M3 21h18M5 21V8l7-5 7 5v13M9 21v-6h6v6',
  check: 'M4 12l5 5L20 6',
  x: 'M6 6l12 12M18 6L6 18',
  plus: 'M12 5v14M5 12h14',
  minus: 'M5 12h14',
  trash: 'M4 7h16M9 7V4h6v3M6 7l1 14h10l1-14M10 11v6M14 11v6',
  edit: 'M4 20h4L19 9l-4-4L4 16zM14 6l4 4',
  upload: 'M12 16V4M7 9l5-5 5 5M4 20h16',
  link: 'M10 14a4 4 0 0 0 6 0l3-3a4 4 0 0 0-6-6l-1 1M14 10a4 4 0 0 0-6 0l-3 3a4 4 0 0 0 6 6l1-1',
  gift: 'M3 9h18v4H3zM5 13h14v8H5zM12 9v12M12 9C10 4 6 5 7 8M12 9c2-5 6-4 5-1',
  chart: 'M4 20V10M10 20V4M16 20v-7M22 20H2',
  home: 'M3 11l9-8 9 8M5 9v12h14V9',
  settings: 'M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM19.4 15a1.6 1.6 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.6 1.6 0 0 0-2.7 1.1V21a2 2 0 0 1-4 0v-.1a1.6 1.6 0 0 0-2.7-1.1l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1A1.6 1.6 0 0 0 3.6 15H3a2 2 0 0 1 0-4h.1a1.6 1.6 0 0 0 1.1-2.7l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1A1.6 1.6 0 0 0 9.6 4.6V3a2 2 0 0 1 4 0v.1a1.6 1.6 0 0 0 2.7 1.1l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.6 1.6 0 0 0 1.1 2.7H21a2 2 0 0 1 0 4h-.1a1.6 1.6 0 0 0-1.5 1.3z',
  list: 'M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01',
  tag: 'M3 3h8l10 10-8 8L3 11zM7.5 7.5h.01',
  logout: 'M15 4h4v16h-4M10 17l5-5-5-5M15 12H3',
  menu: 'M4 6h16M4 12h16M4 18h16',
  chevronLeft: 'M15 18l-6-6 6-6',
  chevronRight: 'M9 18l6-6-6-6',
  chevronDown: 'M6 9l6 6 6-6',
  arrowRight: 'M5 12h14M13 6l6 6-6 6',
  image: 'M3 4h18v16H3zM3 16l5-5 4 4 3-3 6 6M15.5 8.5h.01',
  info: 'M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20zM12 16v-5M12 8h.01',
  alert: 'M12 3l10 18H2zM12 10v4M12 17.5h.01',
  star: 'M12 3l2.8 5.8 6.2.9-4.5 4.4 1 6.2L12 17.4 6.5 20.3l1-6.2L3 9.7l6.2-.9z',
  clock: 'M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20zM12 6v6l4 2',
  wallet: 'M3 6h16v14H3zM3 6l13-3v3M16 13h3',
  key: 'M8 15a4 4 0 1 0 0-.01M11 12l9-9M17 6l3 3M15 8l2 2',
}

const FALLBACK = 'sparkle'

export function hasIcon(name: string) {
  return name in PATHS
}

export interface IconProps extends SVGProps<SVGSVGElement> {
  name: string
  size?: number
}

export function Icon({ name, size = 18, strokeWidth = 1.7, ...rest }: IconProps) {
  const d = PATHS[name] ?? PATHS[FALLBACK]
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...rest}
    >
      <path d={d} />
    </svg>
  )
}
