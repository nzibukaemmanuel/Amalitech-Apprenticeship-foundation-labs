const express = require('express');
const path = require('path');
const store = require('./store');

const app = express();
const startTime = Date.now();

app.use(express.json());
app.use(express.static(path.join(__dirname, '..', 'public')));


app.get('/health', (req, res) => {
  res.json({
    status: 'ok',
    uptime: Math.round((Date.now() - startTime) / 1000)
  });
});


app.post('/api/enumerators', (req, res) => {
  try {
    const { name, target, dailyTarget, dailyStipend, supervisor, phoneNumber } = req.body;
    const enumerator = store.addEnumerator(
      name,
      Number(target),
      dailyTarget === undefined || dailyTarget === '' ? 0 : Number(dailyTarget),
      supervisor || '',
      phoneNumber || '',
      dailyStipend === undefined || dailyStipend === '' ? 0 : Number(dailyStipend)
    );
    console.log(`[INFO] Enumerator added: id=${enumerator.id} name=${enumerator.name}`);
    res.status(201).json(enumerator);
  } catch (err) {
    console.log(`[ERROR] Failed to add enumerator: ${err.message}`);
    res.status(400).json({ error: err.message });
  }
});

app.get('/api/enumerators', (req, res) => {
  res.json(store.listEnumerators());
});


app.post('/api/enumerators/:id/progress', (req, res) => {
  try {
    const { date, count } = req.body;
    const enumerator = store.logProgress(req.params.id, date, Number(count));
    console.log(
      `[INFO] Progress logged: enumerator=${enumerator.id} date=${date} count=${count}`
    );
    res.status(201).json(enumerator);
  } catch (err) {
    console.log(`[ERROR] Failed to log progress: ${err.message}`);
    res.status(400).json({ error: err.message });
  }
});


app.get('/api/dashboard', (req, res) => {
  res.json(store.getDashboard());
});


app.get('/api/report', (req, res) => {
  res.json(store.getProjectReport());
});


app.get('/api/report/export', (req, res) => {
  const { days, summary } = store.getProjectReport();

  const escapeCsv = (value) => {
    const str = String(value === null || value === undefined ? '' : value);
    return /[",\n]/.test(str) ? `"${str.replace(/"/g, '""')}"` : str;
  };
  const toCsvRow = (values) => values.map(escapeCsv).join(',');

  const lines = [];
  lines.push('# Daily log');
  lines.push(
    toCsvRow(['Enumerator', 'Phone', 'Date', 'Count', 'Daily Target', 'Daily Stipend', 'Met Daily Target'])
  );
  days.forEach((d) => {
    lines.push(
      toCsvRow([
        d.enumeratorName,
        d.phoneNumber || '',
        d.date,
        d.count,
        d.dailyTarget || '',
        d.dailyStipend || '',
        d.metDailyTarget
      ])
    );
  });

  lines.push('');
  lines.push('# Project summary');
  lines.push(
    toCsvRow(['Enumerator', 'Phone', 'Target', 'Daily Stipend', 'Completed', 'Percentage', 'Days Logged', 'Days Behind Daily Target'])
  );
  summary.forEach((s) => {
    lines.push(
      toCsvRow([
        s.enumeratorName,
        s.phoneNumber || '',
        s.target,
        s.dailyStipend || '',
        s.completed,
        `${s.percentage}%`,
        s.daysLogged,
        s.daysBehindDailyTarget === null ? 'n/a' : s.daysBehindDailyTarget
      ])
    );
  });

  const csv = lines.join('\n');
  console.log('[INFO] Project report exported as CSV');
  res.setHeader('Content-Type', 'text/csv');
  res.setHeader('Content-Disposition', 'attachment; filename="fieldtracker-report.csv"');
  res.send(csv);
});

module.exports = app;
