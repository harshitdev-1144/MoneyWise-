# MoneyWise — Student Pocket Money & Savings Tracker

MoneyWise is a browser-based pocket money and savings tracker designed for students. It runs completely in the browser with no login, sign-up, or backend server, persisting transactions, monthly cycles, budgets, and savings goals in `localStorage`.

## Project Files

- `index.html` — Semantic HTML5 layout, forms, dashboard sections, Budget Keeper card, footer reset, and edit modal
- `styles.css` — Responsive CSS Grid/Flexbox layout for mobile (`320px`+) and desktop viewports
- `app.js` — Vanilla JavaScript application state, validation, `localStorage` persistence, Chart.js integration, filtering/search, smart alerts, monthly cycle rollover, and Budget Keeper
- `README.md` — Project overview, screenshots guide, and list of all AI tools, libraries, and tools used

## Features

- **Add Transactions (F1):** Record Money In (`in`) or Money Out (`out`) entries with strict validation rejecting blank required fields, non-positive/invalid amounts, and impossible/invalid calendar dates (`YYYY-MM-DD`).
- **Saved History (F2):** Lists all saved transactions newest-first and persists across refreshes/reopens via `localStorage`.
- **Edit & Delete (F3):** Edit any entry in a validated modal or delete it, immediately updating KPI totals, the category chart, goal progress, budget usage, and smart alerts.
- **Filter & Search (F4):** Filter transactions by category and date range (`YYYY-MM-DD`), plus live keyword search across notes, categories, amounts, dates, and month cycles.
- **Savings Goal & Dashboard (F5):** Displays Total Money Received, Total Money Spent, Current Balance, a Chart.js Spending by Category doughnut chart, and an interactive Savings Goal progress bar with target amount, target date, and optional goal name.
- **Smart Alerts (F6):** Dynamically updates alerts on every data change, including a date-based daily savings pace alert toward the dated goal, a category spending percentage alert, a cashflow/savings rate alert, and a monthly budget watch alert. Alerts include interactive quick-action buttons, expandable breakdowns with clickable category chips, customizable warning thresholds (**Alert Settings**), and `×` discard/restore controls.
- **Monthly Reset (New Saving Cycle):** Starts a fresh monthly cycle (`Month #1`, `Month #2`, ...) for KPIs, budget usage, and the spending chart **without deleting any transaction history**. Incomplete savings goals and their accumulated savings remain intact across months; completed goals roll over cleanly.
- **Budget Keeper (Bonus):** Set an optional monthly spending limit (`₹`) with a live progress bar, **Safe Daily Spend** allowance for the remaining days of the month, optional **per-category spending caps** with individual progress bars, and automatic Smart Alerts at `80%` and `>100%`.
- **Reset Software:** Includes a **Reset Software** button in the bottom-left footer to wipe all saved transactions, goals, budgets, cycles, and settings from `localStorage`.

## AI Tools, Libraries & Tools Used

- **Google Antigravity (AI Coding Assistant powered by Gemini)** — Code review, minor CSS tweaks, and edge-case test verification
- **HTML5 / CSS3 / Vanilla JavaScript (ES6+)** — Core application structure, responsive styling, and client-side state/DOM logic
- **[Chart.js](https://www.chartjs.org/) (`v4.4.7` via jsDelivr CDN)** — Interactive doughnut chart for Spending by Category
- **Browser `localStorage` API** — Client-side persistence for transactions, monthly cycles, goals, budgets, and alert preferences
- **Browser `Intl.NumberFormat` (`en-IN`, `INR`)** — Indian Rupee (`₹`) currency formatting

## Screenshots

### Desktop View
![MoneyWise Desktop KPIs, Add Transaction & Category Chart](screenshots/desktop-top.jpg)
![MoneyWise Desktop Savings Goal & Scrollable History](screenshots/desktop-history-goal.jpg)
![MoneyWise Desktop Budget Keeper & Software Reset](screenshots/desktop-budget-reset.jpg)

### Mobile View
| Top & KPIs | Goal & Chart | Search & History | Budget Keeper & Reset |
| :---: | :---: | :---: | :---: |
| ![Mobile Top](screenshots/mobile-top.jpg) | ![Mobile Goal & Chart](screenshots/mobile-goal-chart.jpg) | ![Mobile History](screenshots/mobile-history.png) | ![Mobile Budget Keeper](screenshots/mobile-budget-reset.png) |

## How to Run

Open `index.html` directly in any modern web browser, or serve the folder with a local static file server:

```bash
python3 -m http.server 8000
```
