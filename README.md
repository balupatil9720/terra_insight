# Terra_Insight – Demand Planning Dashboard

A lightweight interactive dashboard for operations teams to track weekly demand, filter, sort, and manage items.

## Getting Started

### Install dependencies
```bash
npm install
```

### Run the development server
```bash
npm run dev
```

Open http://localhost:5173 to view the dashboard.

## Features

- Core grid with colour-coded demand cells (green/amber/red based on target %)
- Status badges for active, paused, discontinued
- Filter by category dropdown + status checkboxes
- Sort by any weekly column (ascending/descending)
- Dynamic summary row (updates on filter)
- Detail panel (side drawer) with average, zero weeks, tracking indicator, and sparkline
- Add new item modal with validation (inline errors, no alerts)
- Reset filters button
- Keyboard: Escape closes panel/modal
- LocalStorage persistence – added items survive page refresh