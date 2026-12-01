import type { JSX } from 'preact';

/**
 * Refined barbell: a full bar, two plates and two collars. Five shapes stay
 * readable down to a 16 px favicon and up to the splash screen.
 */
export function BrandMark({
  size = 28,
  class: extra,
}: {
  size?: number;
  class?: string;
}): JSX.Element {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="currentColor"
      aria-hidden="true"
      class={extra}
    >
      <rect x="4" y="28.5" width="56" height="7" rx="2.5" />
      <rect x="9.5" y="17" width="8" height="30" rx="2.5" />
      <rect x="46.5" y="17" width="8" height="30" rx="2.5" />
      <rect x="21" y="22" width="4.5" height="20" rx="1.5" />
      <rect x="38.5" y="22" width="4.5" height="20" rx="1.5" />
    </svg>
  );
}
