const express = require('express');
const path = require('path');
const store = require('./store');

const app = express();
const startTime = Date.now();

app.use(express.json());
app.use(express.static(path.join(__dirname, '..', 'public')));

// US-6: health-check endpoint for uptime monitoring
app.get('/health', (req, res) => {
  res.json({
    status: 'ok',
    uptime: Math.round((Date.now() - startTime) / 1000)
  });
});

// US-1: add enumerators to a project
app.post('/api/enumerators', (req, res) => {
  try {
    const { name, target, dailyTarget, supervisor, phoneNumber } = req.body;
    const enumerator = store.addEnumerator(
      name,
      Number(target),
      dailyTarget === undefined || dailyTarget === '' ? 0 : Number(dailyTarget),
      supervisor || '',
      phoneNumber || ''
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

// US-2: log completed interviews per enumerator per day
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

// US-3 + US-4: summary dashboard with behind-target flagging
app.get('/api/dashboard', (req, res) => {
  res.json(store.getDashboard());
});

// US-5: full project report, for end-of-project review
app.get('/api/report', (req, res) => {
  res.json(store.getProjectReport());
});

// US-5: export the project report as a downloadable CSV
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
    toCsvRow(['Enumerator', 'Phone', 'Date', 'Count', 'Daily Target', 'Met Daily Target'])
  );
  days.forEach((d) => {
    lines.push(
      toCsvRow([d.enumeratorName, d.phoneNumber || '', d.date, d.count, d.dailyTarget || '', d.metDailyTarget])
    );
  });

  lines.push('');
  lines.push('# Project summary');
  lines.push(
    toCsvRow(['Enumerator', 'Phone', 'Target', 'Completed', 'Percentage', 'Days Logged', 'Days Behind Daily Target'])
  );
  summary.forEach((s) => {
    lines.push(
      toCsvRow([
        s.enumeratorName,
        s.phoneNumber || '',
        s.target,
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
