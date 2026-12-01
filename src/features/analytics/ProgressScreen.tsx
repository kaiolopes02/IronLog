import { useCallback, useEffect, useMemo, useRef, useState } from 'preact/hooks';
import { useApp } from '@/app/AppContext';
import { navigate } from '@/app/router';
import { APP_CONFIG } from '@/core/config/app.config';
import { formatNumber, useI18n } from '@/core/i18n';
import { buildHeatmap } from '@/domain/services/heatmap';
import { estimateOneRepMax } from '@/domain/services/one-rep-max';
import { bestRecords, countsForPr, RECORD_RULES } from '@/domain/services/records';
import { setTypeIndex, weeklyVolume } from '@/domain/services/volume';
import { chartHint } from '@/features/analytics/chart-hint';
import { useLiveQuery } from '@/shared/hooks/useLiveQuery';
import { Badge, Button, Card, EmptyState, Header, Select } from '@/shared/components/ui';
import { LineChart } from '@/shared/components/Chart';
import { RouteChart } from '@/shared/components/RouteChart';
import { paletteFor } from '@/shared/theme';
import { exerciseLabel } from '@/shared/utils/labels';
import { formatDate, toDateKey } from '@/shared/utils/date';
import { fromKg, toKg } from '@/shared/utils/units';

export default function ProgressScreen() {
  const { services, settings } = useApp();
  const { t, locale } = useI18n();
  const year = new Date().getFullYear();
  const yearStart = new Date(year, 0, 1).getTime();
  const [exerciseId, setExerciseId] = useState('');
  const heatmapRef = useRef<HTMLDivElement>(null);

  const exercises = useLiveQuery(() => services.repos.exercises.all(), [services.repos], []);
  const setTypes = useLiveQuery(() => services.repos.catalog.setTypes(), [services.repos], []);
  const sets = useLiveQuery(() => services.repos.sets.allSince(0), [services.repos], []);
  const sessions = useLiveQuery(
    () => services.repos.sessions.since(yearStart),
    [services.repos, yearStart],
    [],
  );

  const typeIndex = useMemo(() => setTypeIndex(setTypes ?? []), [setTypes]);
  const completed = useMemo(() => (sets ?? []).filter((set) => set.completed), [sets]);

  const options = useMemo(() => {
    const withSets = new Set(completed.map((set) => set.exerciseId));
    return (exercises ?? []).filter((exercise) => withSets.has(exercise.id));
  }, [exercises, completed]);

  const currentId =
    exerciseId && options.some((exercise) => exercise.id === exerciseId)
      ? exerciseId
      : options[0]?.id ?? '';

  const chartPoints = useMemo(() => {
    if (!currentId) return [];
    const byDay = new Map<string, number>();
    for (const set of completed) {
      if (set.exerciseId !== currentId) continue;
      if (!countsForPr(set, typeIndex)) continue;
      const kg = toKg(set.weight, set.unit);
      if (kg <= 0) continue;
      const value = estimateOneRepMax(kg, set.reps, settings.formulaId);
      const key = toDateKey(set.completedAt);
      byDay.set(key, Math.max(byDay.get(key) ?? 0, value));
    }
    return [...byDay.entries()]
      .sort((a, b) => a[0].localeCompare(b[0]))
      .map(([key, value]) => ({
        x: new Date(`${key}T12:00:00`).getTime(),
        y: fromKg(value, settings.unit),
      }))
      .slice(-APP_CONFIG.analytics.maxChartPoints);
  }, [completed, currentId, typeIndex, settings.formulaId, settings.unit]);

  const prSets = useMemo(
    () =>
      completed.filter(
        (set) => set.exerciseId === currentId && countsForPr(set, typeIndex),
      ),
    [completed, currentId, typeIndex],
  );
  const loadedSets = prSets.filter((set) => toKg(set.weight, set.unit) > 0).length;
  const hint = chartHint(prSets.length, loadedSets, chartPoints.length);

  const formatValue = useCallback(
    (value: number) => `${formatNumber(value, locale, 1)} ${settings.unit}`,
    [settings.unit, locale],
  );

  const weeks = useMemo(
    () =>
      weeklyVolume(
        completed,
        exercises ?? [],
        typeIndex,
        APP_CONFIG.analytics.defaultWeeks,
        Date.now(),
        settings.weekStartsOn,
      ),
    [completed, exercises, typeIndex, settings.weekStartsOn],
  );

  const routePoints = useMemo(
    () =>
      weeks.map((week, index) => ({
        label: new Intl.DateTimeFormat(locale, { day: '2-digit', month: '2-digit' })
          .format(week.weekStart)
          .replace('.', ''),
        value: fromKg(week.totalKg, settings.unit),
        current: index === weeks.length - 1,
      })),
    [weeks, locale, settings.unit],
  );
  const routeTotal = formatNumber(
    fromKg(weeks[weeks.length - 1]?.totalKg ?? 0, settings.unit),
    locale,
  );

  const heatmap = useMemo(
    () =>
      buildHeatmap(
        (sessions ?? []).filter((session) => session.startedAt >= yearStart).map((session) => session.startedAt),
        year,
        settings.weekStartsOn,
      ),
    [sessions, year, yearStart, settings.weekStartsOn],
  );

  const records = useMemo(
    () => bestRecords(completed, typeIndex, settings.formulaId, APP_CONFIG.analytics.prLimit),
    [completed, typeIndex, settings.formulaId],
  );

  const monthLabels = useMemo(
    () =>
      heatmap.monthLabels.map(({ column, label }) => ({
        column,
        text: new Intl.DateTimeFormat(locale, { month: 'short' })
          .format(new Date(year, Number(label) - 1, 1))
          .replace('.', ''),
      })),
    [heatmap.monthLabels, locale, year],
  );

  const weekLabels = useMemo(() => {
    const sunday = new Date(2024, 0, 7);
    return Array.from({ length: 7 }, (_, index) => {
      const date = new Date(sunday);
      date.setDate(sunday.getDate() + ((index + settings.weekStartsOn) % 7));
      return new Intl.DateTimeFormat(locale, { weekday: 'short' }).format(date).replace('.', '');
    });
  }, [locale, settings.weekStartsOn]);

  const todayKey = toDateKey(Date.now());

  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      const node = heatmapRef.current;
      if (node) node.scrollLeft = node.scrollWidth;
    });
    return () => cancelAnimationFrame(frame);
  }, [heatmap.columnCount, year]);

  if (completed.length === 0) {
    return (
      <div class="space-y-4">
        <Header title={t('analytics.title')} />
        <div class="px-4">
          <EmptyState
            title={t('analytics.noData')}
            action={<Button onClick={() => navigate('/workouts')}>{t('home.startWorkout')}</Button>}
          />
        </div>
      </div>
    );
  }

  return (
    <div class="space-y-5 pb-6">
      <Header
        title={t('analytics.title')}
        subtitle={`${completed.length} ${t('common.sets')} · ${heatmap.total} ${t(
          heatmap.total === 1 ? 'analytics.sessionInYear' : 'analytics.sessionsInYear',
        )}`}
      />

      <section class="space-y-2 px-4">
        <h2 class="text-[11px] font-semibold uppercase tracking-[0.14em] text-muted">
          {t('analytics.e1rm')}
        </h2>
        <Select value={currentId} onChange={(event) => setExerciseId(event.currentTarget.value)}>
          {options.map((exercise) => (
            <option key={exercise.id} value={exercise.id}>
              {exerciseLabel(t, exercise)}
            </option>
          ))}
        </Select>
        <Card class="p-2">
          {hint === null ? (
            <LineChart
              points={chartPoints}
              label={t('analytics.e1rm')}
              format={formatValue}
            />
          ) : (
            <p class="px-2 py-3 text-xs text-muted">{t(`analytics.${hint}`)}</p>
          )}
        </Card>
      </section>

      <section class="space-y-2 px-4">
        <h2 class="text-[11px] font-semibold uppercase tracking-[0.14em] text-muted">
          {t('analytics.weeklyVolume')}
        </h2>
        <Card class="space-y-3">
          <div class="flex items-baseline justify-between gap-2">
            <span class="tnum font-display text-2xl font-semibold text-ink">
              {routeTotal} {settings.unit}
            </span>
            <span class="text-[10px] uppercase tracking-[0.12em] text-muted">
              {t('analytics.last12')}
            </span>
          </div>
          <RouteChart
            points={routePoints}
            labelEvery={3}
            ariaLabel={`${t('analytics.weeklyVolume')}: ${routePoints
              .map((point) => `${point.label} ${Math.round(point.value)} ${settings.unit}`)
              .join(', ')}`}
          />
        </Card>
      </section>

      <section class="space-y-2 px-4">
        <h2 class="text-[11px] font-semibold uppercase tracking-[0.14em] text-muted">
          {t('analytics.byMuscle')}
        </h2>
        <Card class="space-y-2">
          {(() => {
            const totals: Record<string, number> = {};
            for (const week of weeks) {
              for (const [muscle, value] of Object.entries(week.byMuscle)) {
                totals[muscle] = (totals[muscle] ?? 0) + value;
              }
            }
            const entries = Object.entries(totals).sort((a, b) => b[1] - a[1]);
            const max = Math.max(1, ...entries.map(([, value]) => value));
            return entries.map(([muscle, value]) => (
              <div key={muscle} class="space-y-1">
                <div class="flex justify-between text-xs">
                  <span class="text-ink">{t(`muscleGroups.${muscle}`)}</span>
                  <span class="tnum text-muted">
                    {formatNumber(fromKg(value, settings.unit), locale)} {settings.unit}
                  </span>
                </div>
                <div class="h-2 overflow-hidden rounded-full bg-line">
                  <div
                    class="h-full rounded-full bg-primary"
                    style={{ width: `${Math.round((value / max) * 100)}%` }}
                  />
                </div>
              </div>
            ));
          })()}
        </Card>
      </section>

      <section class="space-y-2 px-4">
        <h2 class="text-[11px] font-semibold uppercase tracking-[0.14em] text-muted">
          {t('analytics.heatmap')} {year}
        </h2>
        <Card class="space-y-2 p-2">
          {heatmap.total === 0 ? (
            <p class="px-2 py-4 text-xs text-muted">{t('analytics.heatmapEmpty')}</p>
          ) : (
            <>
              <div class="no-scrollbar overflow-x-auto" ref={heatmapRef}>
                <div class="flex gap-1">
                  <div
                    class="grid shrink-0 gap-[2px] pt-4 text-[8px] leading-[10px] text-muted"
                    style={{ gridTemplateRows: 'repeat(7, 10px)' }}
                  >
                    {weekLabels.map((label, index) => (
                      <span key={`${label}-${index}`} class="w-6 text-right">
                        {index % 2 === 0 ? label : ''}
                      </span>
                    ))}
                  </div>
                  <div>
                    <div
                      class="relative mb-1 h-3"
                      style={{ width: `${heatmap.columnCount * 12}px` }}
                    >
                      {monthLabels.map(({ column, text }) => (
                        <span
                          key={`${column}-${text}`}
                          class="absolute top-0 text-[9px] uppercase tracking-[0.06em] text-muted"
                          style={{ left: `${column * 12}px` }}
                        >
                          {text}
                        </span>
                      ))}
                    </div>
                    <div
                      class="grid gap-[2px]"
                      style={{
                        gridAutoFlow: 'column',
                        gridTemplateRows: 'repeat(7, 10px)',
                        gridAutoColumns: '10px',
                        width: `${heatmap.columnCount * 12}px`,
                      }}
                    >
                      {heatmap.weeks.flat().map((cell, index) => (
                        <div
                          key={index}
                          title={cell ? `${cell.date}: ${cell.count}` : ''}
                          style={{
                            backgroundColor: cell
                              ? paletteFor(settings.theme).heat[cell.level]
                              : 'transparent',
                          }}
                          class={`rounded-[2px] ${
                            cell?.date === todayKey ? 'outline outline-1 outline-primary' : ''
                          }`}
                        />
                      ))}
                    </div>
                  </div>
                </div>
              </div>
              <div class="flex items-center justify-end gap-1 text-[10px] text-muted">
                <span>{t('analytics.period')}</span>
                {paletteFor(settings.theme).heat.map((color) => (
                  <span
                    key={color}
                    class="h-2.5 w-2.5 rounded-[2px]"
                    style={{ backgroundColor: color }}
                  />
                ))}
              </div>
            </>
          )}
        </Card>
      </section>

      <section class="space-y-2 px-4">
        <h2 class="text-[11px] font-semibold uppercase tracking-[0.14em] text-muted">
          {t('analytics.prs')}
        </h2>
        <Card class="space-y-2">
          {records.length === 0 ? (
            <p class="text-xs text-muted">{t('records.none')}</p>
          ) : (
            records.map((record) => {
              const exercise = (exercises ?? []).find((item) => item.id === record.exerciseId);
              const rule = RECORD_RULES.find((item) => item.id === record.kindId);
              return (
                <div
                  key={`${record.kindId}:${record.exerciseId}`}
                  class="flex items-center justify-between gap-2 border-b border-line pb-2"
                >
                  <div class="min-w-0">
                    <p class="truncate text-sm text-ink">{exerciseLabel(t, exercise)}</p>
                    <p class="text-[11px] text-muted">
                      {rule ? t(rule.nameKey) : record.kindId} ·{' '}
                      {formatDate(record.achievedAt, locale)}
                    </p>
                  </div>
                  <Badge tone="success">
                    {formatValue(fromKg(record.value, settings.unit))}
                  </Badge>
                </div>
              );
            })
          )}
        </Card>
      </section>

      <div class="px-4">
        <Button block variant="outline" onClick={() => navigate('/body')}>
          {t('biometrics.title')}
        </Button>
      </div>
    </div>
  );
}
