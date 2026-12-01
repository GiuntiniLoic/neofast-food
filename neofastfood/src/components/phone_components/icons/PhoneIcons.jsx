/**
 * Small line icons of the smartphone screens.
 * They use currentColor, so they take the colour of the surrounding text.
 */
const base = {
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.6,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
  'aria-hidden': true,
  focusable: false,
};

export function AccountIcon({ size = 16 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 16 16" {...base}>
      <circle cx="8" cy="5.2" r="3" />
      <path d="M2.2 14.5c.6-2.9 3-4.6 5.8-4.6s5.2 1.7 5.8 4.6" />
    </svg>
  );
}

export function SearchIcon({ size = 16 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 16 16" {...base}>
      <circle cx="7" cy="7" r="5" />
      <path d="M10.7 10.7 14.5 14.5" />
    </svg>
  );
}

export function PinIcon({ size = 15 }) {
  return (
    <svg width={size * 0.8} height={size} viewBox="0 0 12 15" aria-hidden="true" focusable="false">
      <path
        d="M6 0C2.7 0 0 2.6 0 5.8 0 10.2 6 15 6 15s6-4.8 6-9.2C12 2.6 9.3 0 6 0Z"
        fill="currentColor"
      />
      <circle cx="6" cy="5.7" r="2.2" fill="#fff" />
    </svg>
  );
}

export function ChevronDownIcon({ size = 12 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 12 12" {...base}>
      <path d="M2.5 4.5 6 8l3.5-3.5" />
    </svg>
  );
}

export function ArrowRightIcon({ size = 20 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 20 20" {...base} strokeWidth={1.8}>
      <path d="M3.5 10h13M11.5 5l5 5-5 5" />
    </svg>
  );
}

export function GroupIcon({ size = 28 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 28 28" {...base} strokeWidth={1.8}>
      <circle cx="10.5" cy="9.5" r="3.6" />
      <path d="M3.5 22c.6-3.8 3.4-6 7-6s6.4 2.2 7 6" />
      <circle cx="19" cy="10.5" r="2.9" />
      <path d="M19.2 15.6c2.8.2 4.8 2.1 5.3 5.1" />
    </svg>
  );
}

export function ShareIcon({ size = 16 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 16 16" {...base}>
      <path d="M8 10V1.8M5 4.6 8 1.6l3 3" />
      <path d="M3.5 7.5v6h9v-6" />
    </svg>
  );
}

export function CopyIcon({ size = 16 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 16 16" {...base}>
      <rect x="5.2" y="5.2" width="9" height="9" rx="1.5" />
      <path d="M10.8 3V2.8c0-.8-.6-1.3-1.3-1.3H3c-.8 0-1.3.6-1.3 1.3v6.5c0 .8.6 1.3 1.3 1.3h.2" />
    </svg>
  );
}

export function SignalIcon() {
  return (
    <svg width="18" height="12" viewBox="0 0 18 12" aria-hidden="true" focusable="false">
      <rect x="0" y="8" width="3" height="4" rx="1" fill="currentColor" />
      <rect x="5" y="5.5" width="3" height="6.5" rx="1" fill="currentColor" />
      <rect x="10" y="3" width="3" height="9" rx="1" fill="currentColor" />
      <rect x="15" y="0" width="3" height="12" rx="1" fill="currentColor" />
    </svg>
  );
}

export function WifiIcon() {
  return (
    <svg width="16" height="12" viewBox="0 0 16 12" aria-hidden="true" focusable="false">
      <path
        d="M8 2.3c2.3 0 4.4.9 6 2.3l1.2-1.3A10.6 10.6 0 0 0 8 .5C5.2.5 2.6 1.6.8 3.3L2 4.6a8.8 8.8 0 0 1 6-2.3Zm0 3.6c1.3 0 2.5.5 3.5 1.3l1.2-1.3A7 7 0 0 0 8 4.1a7 7 0 0 0-4.7 1.8l1.2 1.3c1-.8 2.2-1.3 3.5-1.3ZM8 9.4c.5 0 1 .2 1.3.5L8 11.5 6.7 9.9c.4-.3.8-.5 1.3-.5Z"
        fill="currentColor"
      />
    </svg>
  );
}

/** Battery outline whose inside is filled according to `level` (0–100). */
export function BatteryIcon({ level = 100 }) {
  const width = Math.max(2, Math.round((18 * Math.min(100, Math.max(0, level))) / 100));
  return (
    <svg width="27" height="13" viewBox="0 0 27 13" aria-hidden="true" focusable="false">
      <rect x="0.5" y="0.5" width="23" height="12" rx="3.5" fill="none" stroke="currentColor" opacity="0.4" />
      <rect x="2.5" y="2.5" width={width} height="8" rx="2" fill="currentColor" />
      <path d="M25 4.5v4c.8-.3 1.4-1.1 1.4-2s-.6-1.7-1.4-2Z" fill="currentColor" opacity="0.4" />
    </svg>
  );
}
