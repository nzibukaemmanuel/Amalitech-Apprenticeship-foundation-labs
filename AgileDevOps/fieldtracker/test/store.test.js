const store = require('../src/store');

beforeEach(() => {
  store.reset();
});

// US-1
describe('US-1: Add Enumerators', () => {
  test('adds an enumerator with zero starting progress', () => {
    const e = store.addEnumerator('Alice', 50);
    expect(e.name).toBe('Alice');
    expect(e.target).toBe(50);
    expect(e.progress).toEqual([]);
    expect(store.listEnumerators()).toHaveLength(1);
  });

  test('rejects an empty name', () => {
    expect(() => store.addEnumerator('', 50)).toThrow('name is required');
  });

  test('rejects a negative target', () => {
    expect(() => store.addEnumerator('Bob', -5)).toThrow('non-negative number');
  });
});

// US-2
describe('US-2: Log Daily Completions', () => {
  test('updates total progress immediately after logging', () => {
    const e = store.addEnumerator('Alice', 50);
    store.logProgress(e.id, '2026-07-01', 10);
    store.logProgress(e.id, '2026-07-02', 5);
    const dash = store.getDashboard();
    const row = dash.enumerators.find((r) => r.id === e.id);
    expect(row.completed).toBe(15);
  });

  test('throws for a non-existent enumerator', () => {
    expect(() => store.logProgress(999, '2026-07-01', 5)).toThrow('not found');
  });

  test('rejects a negative progress count (Sprint 2 error handling)', () => {
    const e = store.addEnumerator('Alice', 50);
    expect(() => store.logProgress(e.id, '2026-07-01', -3)).toThrow('non-negative number');
  });

  test('tags each day against the enumerator\'s own daily target', () => {
    const e = store.addEnumerator('Alice', 50, 10); // daily target = 10
    store.logProgress(e.id, '2026-07-01', 12); // met
    store.logProgress(e.id, '2026-07-02', 4); // missed
    expect(e.progress[0].metDailyTarget).toBe(true);
    expect(e.progress[1].metDailyTarget).toBe(false);
  });

  test('stores and validates daily stipend on enumerator creation', () => {
    const e = store.addEnumerator('Dana', 50, 10, 'Ms. Lee', '0241234567', 20);
    expect(e.dailyStipend).toBe(20);
    expect(() => store.addEnumerator('Eve', 50, 0, '', '', -1)).toThrow('Daily stipend must be a non-negative number');
  });

  test('leaves metDailyTarget as null when no daily target was set', () => {
    const e = store.addEnumerator('Bob', 50); // no daily target
    store.logProgress(e.id, '2026-07-01', 4);
    expect(e.progress[0].metDailyTarget).toBeNull();
  });
});
