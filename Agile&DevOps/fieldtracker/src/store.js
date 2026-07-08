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
function addEnumerator(name, target) {
  if (!name || typeof name !== 'string' || !name.trim()) {
    throw new Error('Enumerator name is required');
  }
  if (typeof target !== 'number' || target < 0) {
    throw new Error('Target must be a non-negative number');
  }
  const enumerator = {
    id: nextId++,
    name: name.trim(),
    target,
    progress: [] // { date, count }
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
  enumerator.progress.push({ date, count });
  return enumerator;
}

function totalCompleted(enumerator) {
  return enumerator.progress.reduce((sum, p) => sum + p.count, 0);
}

function completionPct(enumerator) {
  if (enumerator.target === 0) return 0;
  return (totalCompleted(enumerator) / enumerator.target) * 100;
}

// US-3 + US-4: summary dashboard with per-enumerator flagging
function getDashboard() {
  const rows = enumerators.map((e) => ({
    id: e.id,
    name: e.name,
    target: e.target,
    completed: totalCompleted(e),
    percentage: Math.round(completionPct(e) * 10) / 10
  }));

  const totalTarget = enumerators.reduce((sum, e) => sum + e.target, 0);
  const totalCompletedAll = enumerators.reduce((sum, e) => sum + totalCompleted(e), 0);
  const overallPct = totalTarget === 0 ? 0 : Math.round((totalCompletedAll / totalTarget) * 1000) / 10;

  // Expected pace = average completion % across the team.
  // An enumerator is flagged when below 80% of that expected pace (US-4).
  const avgPct =
    rows.length === 0 ? 0 : rows.reduce((sum, r) => sum + r.percentage, 0) / rows.length;
  const threshold = avgPct * 0.8;

  const flaggedRows = rows.map((r) => ({
    ...r,
    flagged: rows.length > 1 ? r.percentage < threshold : false
  }));

  return {
    totalTarget,
    totalCompleted: totalCompletedAll,
    overallPercentage: overallPct,
    expectedPace: Math.round(avgPct * 10) / 10,
    enumerators: flaggedRows
  };
}

module.exports = {
  reset,
  addEnumerator,
  listEnumerators,
  findEnumerator,
  logProgress,
  getDashboard
};
