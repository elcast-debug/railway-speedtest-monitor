# Railway Speedtest Monitor

Ready-to-upload Node.js project for GitHub and Railway.

## What it does

- Runs a speed test on startup
- Repeats the speed test on a schedule
- Saves the latest result to `data/latest.json`
- Serves an HTML dashboard at `/`
- Serves JSON at `/api/latest`

## Deploy to Railway

1. Upload this folder to a new GitHub repository.
2. In Railway, create a new project from that GitHub repo.
3. Railway should detect Node.js automatically.
4. Set the start command to `npm start` if Railway does not auto-fill it.
5. Generate a public domain in Railway networking.

## Important runtime note

This project calls:

```bash
python3 -m speedtest --json
```

So your Railway runtime must have Python and the `speedtest-cli` module available.

## Environment variables

- `PORT` - provided by Railway automatically
- `SPEEDTEST_INTERVAL_MINUTES` - optional, default `30`
- `SPEEDTEST_COMMAND` - optional override for the command used to run the speed test

Example:

```bash
SPEEDTEST_INTERVAL_MINUTES=15
SPEEDTEST_COMMAND=python3 -m speedtest --json
```

## Quick local run

```bash
npm install
npm start
```

Then open:

- `http://localhost:3000/`
- `http://localhost:3000/api/latest`
