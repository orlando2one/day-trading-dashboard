# Day Trading Dashboard

A trading journal and stats app. Import your broker's trade CSV (or add trades by hand) and see
P&L per day, an equity curve, a calendar heatmap, and win rate by symbol, weekday and time of day.

Runs entirely in your browser. Trades are stored in your browser's local storage and are never uploaded.

## Quick start (Windows, Mac or Linux)

Needs [Node.js 20+](https://nodejs.org/).

1. Clone: `git clone https://github.com/<you>/day-trading-dashboard` and `cd day-trading-dashboard`
2. Install: `npm install`
3. Run: `npm run dev`, open http://localhost:5173, click **Import**, then **Try with sample trades**

To use your own trades, export a CSV from your broker and pick it on the Import screen. Columns are
matched automatically (symbol, side, quantity, entry/exit price and time, P&L, fees); you can fix the
mapping if a column is missed. Other port: `npm run dev -- --port 8767`. Static build: `npm run build`.

## Stack

React, TypeScript, Vite, Tailwind.
