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
});
