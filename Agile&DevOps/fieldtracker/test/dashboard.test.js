const store = require('../src/store');

beforeEach(() => {
  store.reset();
});

// US-3
describe('US-3: Summary Dashboard', () => {
  test('total completed matches the sum of individual enumerator progress', () => {
    const a = store.addEnumerator('Alice', 100);
    const b = store.addEnumerator('Bob', 100);
    store.logProgress(a.id, '2026-07-01', 40);
    store.logProgress(b.id, '2026-07-01', 20);

    const dash = store.getDashboard();
    const sumOfIndividual = dash.enumerators.reduce((s, e) => s + e.completed, 0);

    expect(dash.totalCompleted).toBe(sumOfIndividual);
    expect(dash.totalCompleted).toBe(60);
    expect(dash.totalTarget).toBe(200);
    expect(dash.overallPercentage).toBe(30);
  });
});

// US-4
describe('US-4: Flag Enumerators Behind Target', () => {
  test('flags an enumerator well below the team\'s expected pace', () => {
    const fast = store.addEnumerator('Fast Enumerator', 100);
    const slow = store.addEnumerator('Slow Enumerator', 100);
    store.logProgress(fast.id, '2026-07-01', 90); // 90%
    store.logProgress(slow.id, '2026-07-01', 10); // 10% -> well below 80% of avg (50%)

    const dash = store.getDashboard();
    const fastRow = dash.enumerators.find((e) => e.id === fast.id);
    const slowRow = dash.enumerators.find((e) => e.id === slow.id);

    expect(slowRow.flagged).toBe(true);
    expect(fastRow.flagged).toBe(false);
  });

  test('does not flag anyone when only one enumerator exists', () => {
    const only = store.addEnumerator('Solo', 100);
    store.logProgress(only.id, '2026-07-01', 5);
    const dash = store.getDashboard();
    expect(dash.enumerators[0].flagged).toBe(false);
  });
});
