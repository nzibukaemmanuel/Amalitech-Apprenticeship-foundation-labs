const store = require('../src/store');

beforeEach(() => {
  store.reset();
});

describe('Supervisor tracking', () => {
  test('stores the supervisor name and shows it in the dashboard', () => {
    const enumerator = store.addEnumerator('Alice', 100, 20, 'Mr. Smith');
    const dash = store.getDashboard();

    expect(enumerator.supervisor).toBe('Mr. Smith');
    expect(dash.enumerators[0].supervisor).toBe('Mr. Smith');
  });

  test('stores daily stipend and shows it in the dashboard', () => {
    const enumerator = store.addEnumerator('Carol', 100, 20, 'Mr. Smith', '0241234567', 15.5);
    const dash = store.getDashboard();

    expect(enumerator.dailyStipend).toBe(15.5);
    expect(dash.enumerators[0].dailyStipend).toBe(15.5);
  });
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

  test('does not flag anyone when only one enumerator exists and no daily target is missed', () => {
    const only = store.addEnumerator('Solo', 100);
    store.logProgress(only.id, '2026-07-01', 5);
    const dash = store.getDashboard();
    expect(dash.enumerators[0].flagged).toBe(false);
  });

  test('flags an enumerator who misses their own daily target, even alone on the project', () => {
    const solo = store.addEnumerator('Solo', 100, 20); // daily target = 20
    store.logProgress(solo.id, '2026-07-01', 5); // well short of 20
    const dash = store.getDashboard();
    const row = dash.enumerators[0];
    expect(row.dailyTargetFlagged).toBe(true);
    expect(row.flagged).toBe(true);
    expect(row.daysBehindDailyTarget).toBe(1);
  });
});

describe('US-5: Project Report', () => {
  test('produces one day-row per logged entry and a per-enumerator summary', () => {
    const a = store.addEnumerator('Alice', 100, 10);
    store.logProgress(a.id, '2026-07-01', 12);
    store.logProgress(a.id, '2026-07-02', 4);

    const report = store.getProjectReport();
    expect(report.days).toHaveLength(2);
    expect(report.summary).toHaveLength(1);
    expect(report.summary[0].daysBehindDailyTarget).toBe(1);
    expect(report.summary[0].completed).toBe(16);
  });
});
