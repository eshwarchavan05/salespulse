# SalesPulse — Sales Performance Analytics Dashboard

Production-quality React dashboard for sales analytics.

## Quick Start
```bash
npm install
npm run dev
```
Open http://localhost:5173 — use demo login button or `demo@salespulse.io`.

## Pages
- **Overview** — KPI cards, revenue trend, category mix, YoY bar charts
- **Revenue** — Monthly/quarterly charts, area comparison, year-over-year lines
- **Products** — Top products table (sortable+searchable), pie + bar charts
- **Regions** — Regional insights, state table, growth opportunity cards
- **Customers** — Retention ring, segmentation bars, AOV by customer type
- **Upload** — Drag-and-drop CSV with preview & validation
- **Data Cleaning** — Dedupe, null handling, date normalization
- **EDA** — Stats, distributions, scatter, auto business insights
- **Reports** — Executive summary, CSV export, save + print-to-PDF

## Tech Stack
React 19, Vite, Tailwind CSS 3, Recharts 3, Framer Motion, React Router 7, React Icons, PapaParse, Vitest

## Sample Data
5,000 seeded rows · 2022–2024 · 5 regions · 7 categories · 12 fields

## Your own data
- Grab the template from **Upload → Download a template CSV**; only `date` and `sales` are required.
- Column names are matched loosely (`Revenue`, `Order Date`, `Qty`, `Segment`… all work).
- Dates may be ISO (`2024-03-15`), US (`03/15/2024`) or day-first (`25/12/2024`).
- Files are parsed in the browser and never uploaded anywhere (25 MB limit).

## Scripts
```bash
npm run dev      # start Vite
npm run build    # production build (pages are code-split)
npm test         # vitest - data parsing and aggregation tests
npm run lint     # oxlint
```
