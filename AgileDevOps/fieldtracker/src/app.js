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

  const escapePdfText = (value) => String(value ?? '')
    .replace(/\\/g, '\\\\')
    .replace(/\(/g, '\\(')
    .replace(/\)/g, '\\)');

  const buildPdf = (reportLines) => {
    const contentLines = [];
    let y = 760;

    reportLines.forEach((line) => {
      contentLines.push(`BT /F1 12 Tf 50 ${y} Td (${escapePdfText(line)}) Tj ET`);
      y -= 14;
    });

    const contentStream = contentLines.join('\n');
    const objects = [
      '<< /Type /Catalog /Pages 2 0 R >>',
      '<< /Type /Pages /Kids [3 0 R] /Count 1 >>',
      '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >>',
      `<< /Length ${Buffer.byteLength(contentStream, 'utf8')} >>\nstream\n${contentStream}\nendstream`,
      '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>'
    ];

    let pdf = '%PDF-1.4\n';
    const offsets = [];
    objects.forEach((obj, index) => {
      offsets.push(pdf.length);
      pdf += `${index + 1} 0 obj\n${obj}\nendobj\n`;
    });

    const xrefOffset = pdf.length;
    pdf += `xref\n0 ${objects.length + 1}\n`;
    pdf += '0000000000 65535 f \n';
    offsets.forEach((offset) => {
      pdf += `${String(offset).padStart(10, '0')} 00000 n \n`;
    });

    pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\n`;
    pdf += `startxref\n${xrefOffset}\n%%EOF`;

    return Buffer.from(pdf, 'latin1');
  };

  const reportLines = [
    'FieldTracker Project Report',
    `Generated: ${new Date().toLocaleString()}`,
    '',
    'Daily Log'
  ];

  if (days.length === 0) {
    reportLines.push('No progress logged yet.');
  } else {
    days.forEach((d) => {
      reportLines.push(`${d.enumeratorName} | ${d.date} | Count ${d.count} | ${d.metDailyTarget === null ? 'n/a' : d.metDailyTarget ? 'Met target' : 'Missed target'}`);
    });
  }

  reportLines.push('', 'Project Summary');
  summary.forEach((s) => {
    reportLines.push(`${s.enumeratorName} | Target ${s.target} | Completed ${s.completed} | ${s.percentage}% | Days logged ${s.daysLogged}`);
  });

  const pdf = buildPdf(reportLines);
  console.log('[INFO] Project report exported as PDF');
  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Content-Disposition', 'attachment; filename="fieldtracker-report.pdf"');
  res.send(pdf);
});

app.get('/api/report/export-excel', (req, res) => {
  const { days, summary } = store.getProjectReport();

  const escapeCsv = (value) => {
    const str = String(value === null || value === undefined ? '' : value);
    return /[",\n]/.test(str) ? `"${str.replace(/"/g, '""')}"` : str;
  };
  const toCsvRow = (values) => values.map(escapeCsv).join(',');

  const lines = [];
  lines.push('Daily Log');
  lines.push(['Enumerator', 'Phone', 'Date', 'Count', 'Daily Target', 'Daily Stipend', 'Met Daily Target'].join(','));
  days.forEach((d) => {
    lines.push(toCsvRow([
      d.enumeratorName,
      d.phoneNumber || '',
      d.date,
      d.count,
      d.dailyTarget || '',
      d.dailyStipend || '',
      d.metDailyTarget === null ? 'n/a' : d.metDailyTarget ? 'Met target' : 'Missed target'
    ]));
  });

  lines.push('');
  lines.push('Project Summary');
  lines.push(['Enumerator', 'Phone', 'Target', 'Daily Stipend', 'Completed', 'Percentage', 'Days Logged', 'Days Behind Daily Target'].join(','));
  summary.forEach((s) => {
    lines.push(toCsvRow([
      s.enumeratorName,
      s.phoneNumber || '',
      s.target,
      s.dailyStipend || '',
      s.completed,
      `${s.percentage}%`,
      s.daysLogged,
      s.daysBehindDailyTarget === null ? 'n/a' : s.daysBehindDailyTarget
    ]));
  });

  const csv = lines.join('\n');
  console.log('[INFO] Project report exported as Excel-compatible CSV');
  res.setHeader('Content-Type', 'text/csv; charset=utf-8');
  res.setHeader('Content-Disposition', 'attachment; filename="fieldtracker-report.csv"');
  res.send(csv);
});

module.exports = app;
