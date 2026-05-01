const express = require('express');
const path = require('path');
const fs = require('fs');
const { exec } = require('child_process');

const app = express();
const PORT = process.env.PORT || 3000;
const DATA_DIR = path.join(__dirname, 'data');
const DATA_FILE = path.join(DATA_DIR, 'latest.json');
const INTERVAL_MINUTES = Number(process.env.SPEEDTEST_INTERVAL_MINUTES || 30);
const SPEEDTEST_COMMAND = process.env.SPEEDTEST_COMMAND || 'python3 -m speedtest --json';

if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });

function saveResult(result) {
  fs.writeFileSync(DATA_FILE, JSON.stringify(result, null, 2));
}

function loadResult() {
  if (!fs.existsSync(DATA_FILE)) {
    return {
      status: 'waiting',
      message: 'No speed test result yet',
      intervalMinutes: INTERVAL_MINUTES
    };
  }
  return JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'));
}

function runSpeedtest() {
  exec(SPEEDTEST_COMMAND, { timeout: 120000 }, (err, stdout, stderr) => {
    if (err) {
      saveResult({
        status: 'error',
        error: stderr || err.message,
        command: SPEEDTEST_COMMAND,
        checkedAt: new Date().toISOString(),
        intervalMinutes: INTERVAL_MINUTES
      });
      return;
    }

    try {
      const raw = JSON.parse(stdout);
      saveResult({
        status: 'ok',
        checkedAt: new Date().toISOString(),
        intervalMinutes: INTERVAL_MINUTES,
        pingMs: raw.ping,
        downloadMbps: +(raw.download / 1000000).toFixed(2),
        uploadMbps: +(raw.upload / 1000000).toFixed(2),
        server: raw.server?.name || null,
        sponsor: raw.server?.sponsor || null,
        country: raw.server?.country || null,
        clientIp: raw.client?.ip || null,
        isp: raw.client?.isp || null
      });
    } catch (e) {
      saveResult({
        status: 'error',
        error: e.message,
        rawOutput: stdout?.slice(0, 1000) || '',
        checkedAt: new Date().toISOString(),
        intervalMinutes: INTERVAL_MINUTES
      });
    }
  });
}

app.use(express.static(path.join(__dirname, 'public')));

app.get('/api/latest', (req, res) => {
  res.json(loadResult());
});

app.get('/health', (req, res) => {
  res.json({ ok: true, now: new Date().toISOString() });
});

runSpeedtest();
setInterval(runSpeedtest, INTERVAL_MINUTES * 60 * 1000);

app.listen(PORT, () => {
  console.log(`Server listening on ${PORT}`);
});
