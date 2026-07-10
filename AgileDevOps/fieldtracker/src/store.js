// In-memory data store for FieldTracker.
// Kept intentionally simple (no DB) so the assignment's Sprint 1-2 scope
// stays focused on the user stories rather than infrastructure.

let enumerators = [];
let nextId = 1;

function reset() {
  enumerators = [];
  nextId = 1;
}

// US-1: add enumerators to a project
// dailyTarget is optional. If omitted (or 0), daily-target flagging is
// simply skipped for that enumerator -- only the overall pace flag applies.
function addEnumerator(name, target, dailyTarget = 0, supervisor = '', phoneNumber = '') {
  if (!name || typeof name !== 'string' || !name.trim()) {
    throw new Error('Enumerator name is required');
  }
  if (typeof target !== 'number' || target < 0) {
    throw new Error('Target must be a non-negative number');
  }
  if (typeof dailyTarget !== 'number' || dailyTarget < 0) {
    throw new Error('Daily target must be a non-negative number');
  }
  if (phoneNumber !== undefined && phoneNumber !== null && typeof phoneNumber !== 'string') {
    throw new Error('Phone number must be a string');
  }
  const enumerator = {
    id: nextId++,
    name: name.trim(),
    target,
    dailyTarget,
    supervisor: supervisor ? supervisor.trim() : '',
    phoneNumber: phoneNumber ? phoneNumber.trim() : '',
    progress: [] // { date, count, metDailyTarget }
  };
  enumerators.push(enumerator);
  return enumerator;
}

function listEnumerators() {
  return enumerators;
}

function findEnumerator(id) {
  return enumerators.find((e) => e.id === Number(id));
}

// US-2: log completed interviews per enumerator per day
// Each entry is tagged against that enumerator's own daily target, so the
// day's performance is reviewable later -- not just folded into a running
// total.
function logProgress(id, date, count) {
  const enumerator = findEnumerator(id);
  if (!enumerator) {
    throw new Error('Enumerator not found');
  }
  if (typeof count !== 'number' || count < 0) {
    // Sprint 2: handle negative/invalid input gracefully instead of crashing
    throw new Error('Progress count must be a non-negative number');
  }
  if (!date) {
    throw new Error('Date is required');
  }
  const entry = {
    date,
    count,
    metDailyTarget: enumerator.dailyTarget > 0 ? count >= enumerator.dailyTarget : null
  };
  enumerator.progress.push(entry);
  return enumerator;
}

function totalCompleted(enumerator) {
  return enumerator.progress.reduce((sum, p) => sum + p.count, 0);
}

function completionPct(enumerator) {
  if (enumerator.target === 0) return 0;
  return (totalCompleted(enumerator) / enumerator.target) * 100;
}

// How many logged days fell short of this enumerator's own daily target.
// null when the enumerator has no daily target set (nothing to compare against).
function daysBehindDailyTarget(enumerator) {
  if (!enumerator.dailyTarget) return null;
  return enumerator.progress.filter((p) => p.metDailyTarget === false).length;
}

// US-3 + US-4: summary dashboard with two independent flags:
//  - paceFlagged: behind the team's average overall completion % (project-level)
//  - dailyTargetFlagged: missed their own daily quota on the most recent logged day
function getDashboard() {
  const rows = enumerators.map((e) => {
    const daysBehind = daysBehindDailyTarget(e);
    const lastEntry = e.progress[e.progress.length - 1] || null;
    return {
      id: e.id,
      name: e.name,
      supervisor: e.supervisor || '',
      phoneNumber: e.phoneNumber || '',
      target: e.target,
      dailyTarget: e.dailyTarget,
      completed: totalCompleted(e),
      percentage: Math.round(completionPct(e) * 10) / 10,
      daysLogged: e.progress.length,
      daysBehindDailyTarget: daysBehind,
      dailyTargetFlagged: lastEntry ? lastEntry.metDailyTarget === false : false
    };
  });

  const totalTarget = enumerators.reduce((sum, e) => sum + e.target, 0);
  const totalCompletedAll = enumerators.reduce((sum, e) => sum + totalCompleted(e), 0);
  const overallPct = totalTarget === 0 ? 0 : Math.round((totalCompletedAll / totalTarget) * 1000) / 10;

  // Expected pace = average completion % across the team.
  // An enumerator is flagged when below 80% of that expected pace (US-4).
  const avgPct =
    rows.length === 0 ? 0 : rows.reduce((sum, r) => sum + r.percentage, 0) / rows.length;
  const threshold = avgPct * 0.8;

  const flaggedRows = rows.map((r) => {
    const paceFlagged = rows.length > 1 ? r.percentage < threshold : false;
    return {
      ...r,
      paceFlagged,
      // combined flag drives the dashboard badge: either signal is worth a supervisor's attention
      flagged: paceFlagged || r.dailyTargetFlagged
    };
  });

  return {
    totalTarget,
    totalCompleted: totalCompletedAll,
    overallPercentage: overallPct,
    expectedPace: Math.round(avgPct * 10) / 10,
    enumerators: flaggedRows
  };
}

// US-5: full project report for end-of-project review and export.
// Returns one row per logged day, per enumerator, plus a per-enumerator
// summary block -- this is what CSV export flattens to a file.
function getProjectReport() {
  const days = [];
  enumerators.forEach((e) => {
    e.progress.forEach((p) => {
      days.push({
        enumeratorId: e.id,
        enumeratorName: e.name,
        supervisor: e.supervisor || '',
        phoneNumber: e.phoneNumber || '',
        date: p.date,
        count: p.count,
        dailyTarget: e.dailyTarget,
        metDailyTarget: p.metDailyTarget
      });
    });
  });

  const summary = enumerators.map((e) => ({
    enumeratorId: e.id,
    enumeratorName: e.name,
    supervisor: e.supervisor || '',
    phoneNumber: e.phoneNumber || '',
    target: e.target,
    completed: totalCompleted(e),
    percentage: Math.round(completionPct(e) * 10) / 10,
    daysLogged: e.progress.length,
    daysBehindDailyTarget: daysBehindDailyTarget(e)
  }));

  return { days, summary };
}

module.exports = {
  reset,
  addEnumerator,
  listEnumerators,
  findEnumerator,
  logProgress,
  getDashboard,
  getProjectReport
};
