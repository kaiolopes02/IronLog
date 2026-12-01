import { useEffect, useRef } from 'preact/hooks';
import uPlot from 'uplot';
import 'uplot/dist/uPlot.min.css';
import { useApp } from '@/app/AppContext';
import { paletteFor } from '@/shared/theme';

export interface ChartPoint {
  x: number;
  y: number;
}

export interface LineChartProps {
  points: readonly ChartPoint[];
  height?: number;
  label?: string;
  format?: (value: number) => string;
}

/**
 * uPlot is only imported by this component, which is only reachable from the
 * lazily loaded analytics route — it never enters the initial bundle.
 */
export function LineChart({ points, height = 180, label = '', format }: LineChartProps) {
  const container = useRef<HTMLDivElement | null>(null);
  const { settings } = useApp();
  const palette = paletteFor(settings.theme);

  useEffect(() => {
    const node = container.current;
    if (!node || points.length === 0) return;

    const width = Math.max(240, node.clientWidth || 320);
    const data: uPlot.AlignedData = [
      points.map((point) => Math.round(point.x / 1000)),
      points.map((point) => point.y),
    ];

    const chart = new uPlot(
      {
        width,
        height,
        padding: [8, 8, 0, 0],
        legend: { show: false },
        cursor: { drag: { x: false, y: false }, points: { show: false } },
        scales: { x: { time: true }, y: { auto: true } },
        series: [
          { label },
          {
            label,
            stroke: palette.primary,
            width: 2,
            points: { show: points.length < 24, size: 5, stroke: palette.primary, fill: palette.background },
            value: (_u, value) => (value === null ? '—' : format ? format(value) : String(value)),
          },
        ],
        axes: [
          {
            stroke: palette.muted,
            grid: { stroke: palette.line, width: 1 },
            ticks: { stroke: palette.line, width: 1 },
            font: '11px "Source Sans 3", system-ui',
          },
          {
            stroke: palette.muted,
            grid: { stroke: palette.line, width: 1 },
            ticks: { stroke: palette.line, width: 1 },
            font: '11px "Source Sans 3", system-ui',
            size: 52,
          },
        ],
      },
      data,
      node,
    );

    const onResize = () => {
      if (container.current) chart.setSize({ width: Math.max(240, container.current.clientWidth), height });
    };
    window.addEventListener('resize', onResize);
    return () => {
      window.removeEventListener('resize', onResize);
      chart.destroy();
    };
  }, [points, height, label, format, palette]);

  if (points.length === 0) return null;

  return <div ref={container} class="w-full overflow-hidden" style={{ height: `${height}px` }} />;
}
