

let enumerators = [];
let nextId = 1;

function reset() {
  enumerators = [];
  nextId = 1;
}

function addEnumerator(name, target, dailyTarget = 0, supervisor = '', phoneNumber = '', dailyStipend = 0) {
  if (!name || typeof name !== 'string' || !name.trim()) {
    throw new Error('Enumerator name is required');
  }
  if (typeof target !== 'number' || target < 0) {
    throw new Error('Target must be a non-negative number');
  }
  if (typeof dailyTarget !== 'number' || dailyTarget < 0) {
    throw new Error('Daily target must be a non-negative number');
  }
  if (typeof dailyStipend !== 'number' || dailyStipend < 0) {
    throw new Error('Daily stipend must be a non-negative number');
  }
  if (phoneNumber !== undefined && phoneNumber !== null && typeof phoneNumber !== 'string') {
    throw new Error('Phone number must be a string');
  }
  const enumerator = {
    id: nextId++,
    name: name.trim(),
    target,
    dailyTarget,
    dailyStipend,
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

function daysBehindDailyTarget(enumerator) {
  if (!enumerator.dailyTarget) return null;
  return enumerator.progress.filter((p) => p.metDailyTarget === false).length;
}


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
      dailyStipend: e.dailyStipend,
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

  
  const avgPct =
    rows.length === 0 ? 0 : rows.reduce((sum, r) => sum + r.percentage, 0) / rows.length;
  const threshold = avgPct * 0.8;

  const flaggedRows = rows.map((r) => {
    const paceFlagged = rows.length > 1 ? r.percentage < threshold : false;
    return {
      ...r,
      paceFlagged,
      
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
        dailyStipend: e.dailyStipend,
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
    dailyStipend: e.dailyStipend,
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
