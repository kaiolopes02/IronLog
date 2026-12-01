import { describe, expect, it } from 'vitest';
import { bestRecords, detectPersonalRecords } from '@/domain/services/records';
import { SET_TYPES, makeSet } from '../../../tests/factories';

describe('personal records', () => {
  it('detects a new estimated 1RM and a new max load', () => {
    const history = [makeSet({ weight: 100, reps: 5 })];
    const candidates = [makeSet({ weight: 105, reps: 5, completedAt: 10 })];
    const records = detectPersonalRecords(history, candidates, SET_TYPES, 'epley');
    const kinds = records.map((record) => record.kindId).sort();
    expect(kinds).toEqual(['e1rm', 'weight']);
    expect(records.every((record) => record.before > 0)).toBe(true);
  });

  it('returns nothing when history is better', () => {
    const history = [makeSet({ weight: 120, reps: 5 })];
    const candidates = [makeSet({ weight: 100, reps: 5 })];
    expect(detectPersonalRecords(history, candidates, SET_TYPES, 'epley')).toEqual([]);
  });

  it('ignores warm-up and pending candidates', () => {
    const history = [makeSet({ weight: 100, reps: 5 })];
    const candidates = [
      makeSet({ weight: 150, reps: 5, setTypeId: 'warmup' }),
      makeSet({ weight: 150, reps: 5, completed: false }),
    ];
    expect(detectPersonalRecords(history, candidates, SET_TYPES, 'epley')).toEqual([]);
  });

  it('compares across units', () => {
    const history = [makeSet({ weight: 100, unit: 'kg', reps: 1 })];
    const candidates = [makeSet({ weight: 230, unit: 'lb', reps: 1 })];
    const records = detectPersonalRecords(history, candidates, SET_TYPES, 'epley');
    expect(records.some((record) => record.kindId === 'weight')).toBe(true);
  });
});

describe('best records', () => {
  it('returns both rules and keeps the best all-time value per exercise', () => {
    const best = bestRecords(
      [
        makeSet({ exerciseId: 'a', weight: 100, reps: 1, completedAt: 1 }),
        makeSet({ exerciseId: 'a', weight: 80, reps: 10, completedAt: 2 }),
        makeSet({ exerciseId: 'b', weight: 60, reps: 5, completedAt: 3 }),
      ],
      SET_TYPES,
      'epley',
    );

    const kindsForA = best
      .filter((record) => record.exerciseId === 'a')
      .map((record) => record.kindId)
      .sort();
    expect(kindsForA).toEqual(['e1rm', 'weight']);
    expect(best.find((r) => r.exerciseId === 'a' && r.kindId === 'weight')?.value).toBe(100);
    // Epley: 80 * (1 + 10/30) = 106.7
    expect(best.find((r) => r.exerciseId === 'a' && r.kindId === 'e1rm')?.value).toBe(106.7);
    expect(best[0].value).toBeGreaterThanOrEqual(best[best.length - 1].value);
  });

  it('ignores warm-up, pending and zero-load sets', () => {
    const best = bestRecords(
      [
        makeSet({ setTypeId: 'warmup', weight: 200, reps: 5 }),
        makeSet({ completed: false, weight: 200, reps: 5 }),
        makeSet({ weight: 0, reps: 5 }),
      ],
      SET_TYPES,
      'epley',
    );
    expect(best).toEqual([]);
  });

  it('respects the limit', () => {
    const best = bestRecords(
      [
        makeSet({ exerciseId: 'a', weight: 100, reps: 1 }),
        makeSet({ exerciseId: 'b', weight: 90, reps: 1 }),
        makeSet({ exerciseId: 'c', weight: 80, reps: 1 }),
      ],
      SET_TYPES,
      'epley',
      2,
    );
    expect(best).toHaveLength(2);
  });
});
