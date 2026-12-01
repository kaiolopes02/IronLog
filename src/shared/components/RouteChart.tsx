import type { JSX } from 'preact';

export interface RoutePoint {
  label: string;
  value: number;
  current?: boolean;
}

/**
 * Weekly progress as a transit line: stations are periods, the accent line is
 * the travelled route, and the current station owns the bigger dot.
 */
export function RouteChart({
  points,
  ariaLabel,
  labelEvery = 1,
  height = 64,
}: {
  points: readonly RoutePoint[];
  ariaLabel: string;
  labelEvery?: number;
  height?: number;
}): JSX.Element | null {
  if (points.length === 0) return null;

  const width = 300;
  const padX = 10;
  const top = 8;
  const base = 52;
  const usable = width - padX * 2;
  const step = points.length > 1 ? usable / (points.length - 1) : 0;
  const max = Math.max(1, ...points.map((point) => point.value));
  const x = (index: number) => padX + index * step;
  const y = (value: number) => base - (value / max) * (base - top);
  const currentIndex = points.findIndex((point) => point.current);
  const traveled = currentIndex >= 0 ? points.slice(0, currentIndex + 1) : points;
  const path = traveled
    .map((point, index) => `${index === 0 ? 'M' : 'L'}${x(index).toFixed(1)} ${y(point.value).toFixed(1)}`)
    .join(' ');

  const labels = points
    .map((point, index) => ({ point, index }))
    .filter(({ index }) => index % labelEvery === 0 || index === points.length - 1);

  return (
    <div class="space-y-1.5">
      <svg
        viewBox={`0 0 ${width} 60`}
        role="img"
        aria-label={ariaLabel}
        class="w-full overflow-visible"
        style={{ height: `${height}px` }}
      >
        <path d={`M${padX} ${base} H${width - padX}`} class="stroke-line" stroke-width="3" stroke-linecap="round" fill="none" />
        <path
          d={path}
          pathLength={1}
          class="route-draw stroke-primary"
          stroke-width="3"
          stroke-linecap="round"
          stroke-linejoin="round"
          fill="none"
        />
        {points.map((point, index) => (
          <circle
            key={`${point.label}-${index}`}
            cx={x(index)}
            cy={y(point.value)}
            r={point.current ? 4.5 : 3}
            class={point.current ? 'fill-primary stroke-bg' : 'fill-bg stroke-muted'}
            stroke-width="2"
          >
            <title>{`${point.label}: ${Math.round(point.value)}`}</title>
          </circle>
        ))}
      </svg>
      <div class="relative h-4 text-[10px] uppercase tracking-[0.08em] text-muted">
        {labels.map(({ point, index }) => (
          <span
            key={`${point.label}-${index}`}
            class={`absolute top-0 whitespace-nowrap ${
              index === 0 ? 'translate-x-0' : index === points.length - 1 ? '-translate-x-full' : '-translate-x-1/2'
            } ${point.current ? 'font-semibold text-primary' : ''}`}
            style={{ left: `${(x(index) / width) * 100}%` }}
          >
            {point.label}
          </span>
        ))}
      </div>
    </div>
  );
}
