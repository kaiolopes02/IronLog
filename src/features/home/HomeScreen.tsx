import { useMemo } from 'preact/hooks';
import { useApp } from '@/app/AppContext';
import { navigate } from '@/app/router';
import { useI18n } from '@/core/i18n';
import { volumeByDay, volumeLoadKg } from '@/domain/services/volume';
import type { SetType } from '@/domain/entities';
import { startSession } from '@/features/workouts/session-actions';
import { useLiveQuery } from '@/shared/hooks/useLiveQuery';
import { Badge, Button, Card, EmptyState, Header } from '@/shared/components/ui';
import { RouteChart } from '@/shared/components/RouteChart';
import { BrandMark } from '@/shared/components/Brand';
import { IconChevronRight, IconFlame, IconPlay } from '@/shared/components/icons';
import {
  addDays,
  formatDate,
  formatDurationShort,
  startOfDay,
  startOfWeek,
  toDateKey,
} from '@/shared/utils/date';
import { fromKg } from '@/shared/utils/units';
import { formatNumber } from '@/core/i18n';
import { toast } from '@/shared/components/Toast';

function streakDays(starts: readonly number[]): number {
  const days = new Set(starts.map((ts) => toDateKey(ts)));
  let streak = 0;
  const cursor = new Date();
  for (let index = 0; index < 365; index++) {
    const key = toDateKey(cursor.getTime());
    if (days.has(key)) {
      streak += 1;
    } else if (index > 0) {
      break;
    }
    cursor.setDate(cursor.getDate() - 1);
  }
  return streak;
}

export function HomeScreen() {
  const { services, settings } = useApp();
  const { t, locale } = useI18n();
  const weekStart = startOfWeek(Date.now(), settings.weekStartsOn);

  const active = useLiveQuery(() => services.repos.sessions.findActive(), [services.repos]);
  const routines = useLiveQuery(() => services.repos.routines.all(), [services.repos], []);
  const recent = useLiveQuery(() => services.repos.sessions.recent(5), [services.repos], []);
  const weekSets = useLiveQuery(
    () => services.repos.sets.allSince(weekStart),
    [services.repos, weekStart],
    [],
  );
  const weekSessions = useLiveQuery(
    () => services.repos.sessions.since(weekStart),
    [services.repos, weekStart],
    [],
  );
  const setTypes = useLiveQuery(() => services.repos.catalog.setTypes(), [services.repos], []);
  const yearSessions = useLiveQuery(
    () => services.repos.sessions.since(Date.now() - 365 * 86_400_000),
    [services.repos],
    [],
  );

  const typeIndex = useMemo(() => {
    const index: Record<string, SetType> = {};
    for (const type of setTypes ?? []) index[type.id] = type;
    return index;
  }, [setTypes]);

  const volume = volumeLoadKg(weekSets ?? [], typeIndex);
  const streak = streakDays((yearSessions ?? []).map((session) => session.startedAt));

  const dayVolume = useMemo(() => volumeByDay(weekSets ?? [], typeIndex), [weekSets, typeIndex]);
  const routePoints = useMemo(() => {
    const today = toDateKey(Date.now());
    return Array.from({ length: 7 }, (_, index) => {
      const ts = startOfDay(addDays(weekStart, index));
      const key = toDateKey(ts);
      return {
        label: new Intl.DateTimeFormat(locale, { weekday: 'short' }).format(ts).replace('.', ''),
        value: dayVolume[key] ?? 0,
        current: key === today,
      };
    });
  }, [weekStart, dayVolume, locale]);

  const weekLabel = `${formatNumber(fromKg(volume, settings.unit), locale)} ${settings.unit}`;
  const completedWeekSets = (weekSets ?? []).filter((set) => set.completed);
  const weekSetCount = completedWeekSets.length;
  const weekExerciseCount = new Set(completedWeekSets.map((set) => set.exerciseId)).size;
  const routeSummary = routePoints
    .map((point) => `${point.label} ${formatNumber(fromKg(point.value, settings.unit), locale)}`)
    .join(', ');

  const startOrResume = async (options: Parameters<typeof startSession>[1]) => {
    if (await services.repos.sessions.findActive()) {
      toast(t('home.resumeHint'));
      navigate('/session');
      return;
    }
    await startSession(services.repos, options);
    navigate('/session');
  };

  const quickStart = () => startOrResume({ name: t('home.quickStart') });

  return (
    <div class="pb-6 lg:px-6">
      <div class="lg:grid lg:grid-cols-[minmax(0,1fr)_20rem] lg:items-start lg:gap-6">
        <div class="space-y-5">
          <div class="flex items-center gap-2 px-4 pt-4">
            <BrandMark size={26} class="text-primary" />
            <span class="font-display text-lg font-semibold tracking-tight text-ink">IronLog</span>
            <Badge tone="primary" class="ml-1">
              {t('app.offlineShort')}
            </Badge>
          </div>

          <Header title={t('home.greeting')} subtitle={t('app.tagline')} />

          {active ? (
            <div class="px-4">
              <button
                type="button"
                onClick={() => navigate('/session')}
                class="flex w-full items-center justify-between gap-3 rounded-xl border border-primary/50 bg-primary/10 p-4 text-left active:bg-primary/20"
              >
                <span>
                  <span class="block text-xs uppercase tracking-wide text-primary">
                    {t('home.resumeHint')}
                  </span>
                  <span class="block truncate text-base font-semibold text-ink">{active.name}</span>
                </span>
                <IconPlay size={22} class="shrink-0 text-primary" />
              </button>
            </div>
          ) : null}

          <div class="px-4">
            <div class="space-y-2 rounded-xl border border-line bg-surface px-4 py-3 text-sm lg:grid lg:grid-cols-2 lg:gap-x-6 lg:gap-y-2 lg:space-y-0">
              {[
                { label: t('home.sessions'), value: String((weekSessions ?? []).length) },
                {
                  label: t('home.streak'),
                  value: `${streak} ${t(streak === 1 ? 'home.day' : 'home.days')}`,
                },
              ].map((row) => (
                <div key={row.label} class="flex items-baseline gap-2">
                  <span class="text-muted">{row.label}</span>
                  <span class="flex-1 -translate-y-0.5 border-b border-dotted border-line" />
                  <span class="tnum font-semibold text-ink">{row.value}</span>
                </div>
              ))}
            </div>
          </div>

          <section class="px-4">
            <Card class="space-y-3">
              <div class="flex items-baseline justify-between gap-2">
                <h2 class="text-[11px] font-semibold uppercase tracking-[0.14em] text-muted">
                  {t('home.route')}
                </h2>
                <span class="text-[10px] uppercase tracking-[0.12em] text-muted">
                  {t('home.thisWeek')}
                </span>
              </div>
              <p class="tnum font-display text-2xl font-semibold leading-none text-ink">
                {weekLabel}
              </p>
              <RouteChart points={routePoints} ariaLabel={`${t('home.route')}: ${routeSummary}`} />
            </Card>
          </section>

          <div class="grid grid-cols-2 gap-2 px-4">
            <Button size="lg" onClick={() => navigate('/workouts')}>
              <IconPlay size={18} /> {t('home.startWorkout')}
            </Button>
            <Button size="lg" variant="outline" onClick={() => void quickStart()}>
              {t('home.quickStart')}
            </Button>
          </div>
        </div>

        <aside class="mt-5 space-y-2 px-4 lg:mt-0 lg:px-0 lg:pt-4">
          <Card class="hidden space-y-2 lg:block">
            <h2 class="text-[11px] font-semibold uppercase tracking-[0.14em] text-muted">
              {t('home.thisWeek')}
            </h2>
            {[
              { label: t('common.sets'), value: String(weekSetCount) },
              { label: t('common.exercises'), value: String(weekExerciseCount) },
            ].map((row) => (
              <div key={row.label} class="flex items-baseline gap-2 text-sm">
                <span class="text-muted">{row.label}</span>
                <span class="flex-1 -translate-y-0.5 border-b border-dotted border-line" />
                <span class="tnum font-semibold text-ink">{row.value}</span>
              </div>
            ))}
          </Card>

          <section class="space-y-2">
            <div class="flex items-center justify-between">
              <h2 class="text-[11px] font-semibold uppercase tracking-[0.14em] text-muted">
                {t('routines.title')}
              </h2>
              <button
                type="button"
                class="flex min-h-touch items-center gap-1 text-xs text-primary"
                onClick={() => navigate('/workouts')}
              >
                {t('common.all')} <IconChevronRight size={14} />
              </button>
            </div>
            {routines.length === 0 ? (
              <EmptyState
                title={t('home.noRoutine')}
                action={
                  <Button variant="outline" onClick={() => navigate('/workouts')}>
                    {t('home.createRoutine')}
                  </Button>
                }
              />
            ) : (
              routines.slice(0, 2).map((routine) => (
                <Card key={routine.id} class="space-y-2">
                  <div class="flex items-center justify-between">
                    <p class="truncate text-sm font-semibold text-ink">{routine.name}</p>
                    <Badge>
                      {routine.days.length} {t('routines.days')}
                    </Badge>
                  </div>
                  <div class="flex flex-wrap gap-2">
                    {routine.days.map((day) => (
                      <button
                        key={day.id}
                        type="button"
                        onClick={() => {
                          void startOrResume({
                            name: day.nameKey ? t(day.nameKey) : day.name,
                            routineId: routine.id,
                            dayId: day.id,
                            exerciseIds: day.exerciseIds,
                          });
                        }}
                        class="flex min-h-touch items-center gap-1 rounded-lg border border-line bg-raised px-3 text-xs font-medium text-ink active:bg-line"
                      >
                        <IconPlay size={14} />
                        {day.nameKey ? t(day.nameKey) : day.name}
                      </button>
                    ))}
                  </div>
                </Card>
              ))
            )}
          </section>

          <div class="flex items-center justify-between">
            <h2 class="text-[11px] font-semibold uppercase tracking-[0.14em] text-muted">
              {t('home.recent')}
            </h2>
            <button
              type="button"
              class="flex min-h-touch items-center gap-1 text-xs text-primary"
              onClick={() => navigate('/workouts')}
            >
              {t('home.viewHistory')} <IconChevronRight size={14} />
            </button>
          </div>
          {recent.length === 0 ? (
            <p class="text-xs text-muted">{t('workout.emptyHistory')}</p>
          ) : (
            recent.map((session) => (
              <div
                key={session.id}
                class="flex items-center justify-between gap-2 border-b border-line py-2"
              >
                <div class="min-w-0">
                  <p class="truncate text-sm text-ink">{session.name}</p>
                  <p class="text-xs text-muted">{formatDate(session.startedAt, locale)}</p>
                </div>
                <span class="tnum text-xs text-muted">
                  {formatDurationShort((session.finishedAt ?? session.startedAt) - session.startedAt)}
                </span>
              </div>
            ))
          )}

          <div class="flex items-center gap-2 pt-2 text-xs text-muted">
            <IconFlame size={16} class="text-primary" />
            {t('settings.offlineNote')}
          </div>
        </aside>
      </div>
    </div>
  );
}
