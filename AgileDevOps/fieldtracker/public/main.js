async function api(path, options) {
  const res = await fetch(path, {
    headers: { 'Content-Type': 'application/json' },
    ...options
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Request failed');
  return data;
}

async function refreshEnumeratorSelect() {
  const list = await api('/api/enumerators');
  const select = document.getElementById('progress-enum');
  select.innerHTML = list
    .map((e) => `<option value="${e.id}">${e.name} (target ${e.target}${e.dailyStipend ? `, stipend ${e.dailyStipend}` : ''})</option>`)
    .join('');
}

async function refreshDashboard() {
  const dash = await api('/api/dashboard');
  document.getElementById('summary').innerHTML = `
    <div>Total Target<strong>${dash.totalTarget}</strong></div>
    <div>Total Completed<strong>${dash.totalCompleted}</strong></div>
    <div>Overall %<strong>${dash.overallPercentage}%</strong></div>
    <div>Expected Pace<strong>${dash.expectedPace}%</strong></div>
  `;
  const tbody = document.querySelector('#dashboard-table tbody');
  tbody.innerHTML = dash.enumerators
    .map((e) => {
      const daysBehind = e.daysBehindDailyTarget === null ? 'n/a' : `${e.daysBehindDailyTarget} / ${e.daysLogged}`;
      const reasons = [];
      if (e.paceFlagged) reasons.push('below team pace');
      if (e.dailyTargetFlagged) reasons.push('missed last daily target');
      const status = e.flagged
        ? `<span class="flag" title="${reasons.join(', ')}">Behind target</span>`
        : '<span class="ok">On track</span>';
      return `<tr>
        <td>${e.name}</td>
        <td>${e.supervisor || '—'}</td>
        <td>${e.phoneNumber || '—'}</td>
        <td>${e.target}</td>
        <td>${e.dailyStipend !== undefined ? e.dailyStipend : '—'}</td>
        <td>${e.completed}</td>
        <td>${e.percentage}%</td>
        <td>${daysBehind}</td>
        <td>${status}</td>
      </tr>`;
    })
    .join('');
}

async function refreshHealth() {
  const health = await api('/health');
  document.getElementById('health').innerHTML =
    `Status: <span>${health.status}</span> &middot; Uptime: ${health.uptime}s`;
}

document.getElementById('add-enumerator-form').addEventListener('submit', async (e) => {
  e.preventDefault();
  const name = document.getElementById('enum-name').value;
  const target = document.getElementById('enum-target').value;
  const dailyTarget = document.getElementById('enum-daily-target').value;
  const dailyStipend = document.getElementById('enum-daily-stipend').value;
  const supervisor = document.getElementById('enum-supervisor').value;
  const phoneNumber = document.getElementById('enum-phone').value;
  const errorEl = document.getElementById('add-error');
  errorEl.textContent = '';
  try {
    await api('/api/enumerators', {
      method: 'POST',
      body: JSON.stringify({
        name,
        target: Number(target),
        dailyTarget: dailyTarget ? Number(dailyTarget) : 0,
        dailyStipend: dailyStipend ? Number(dailyStipend) : 0,
        supervisor,
        phoneNumber
      })
    });
    e.target.reset();
    await refreshEnumeratorSelect();
    await refreshDashboard();
  } catch (err) {
    errorEl.textContent = err.message;
  }
});

document.getElementById('log-progress-form').addEventListener('submit', async (e) => {
  e.preventDefault();
  const id = document.getElementById('progress-enum').value;
  const date = document.getElementById('progress-date').value;
  const count = document.getElementById('progress-count').value;
  const errorEl = document.getElementById('progress-error');
  errorEl.textContent = '';
  try {
    await api(`/api/enumerators/${id}/progress`, {
      method: 'POST',
      body: JSON.stringify({ date, count: Number(count) })
    });
    e.target.reset();
    await refreshDashboard();
  } catch (err) {
    errorEl.textContent = err.message;
  }
});

document.getElementById('export-report-btn').addEventListener('click', () => {
  window.location.href = '/api/report/export';
});

document.getElementById('export-excel-btn').addEventListener('click', () => {
  window.location.href = '/api/report/export-excel';
});

async function init() {
  await refreshEnumeratorSelect();
  await refreshDashboard();
  await refreshHealth();
  setInterval(refreshHealth, 15000);
}

init();
