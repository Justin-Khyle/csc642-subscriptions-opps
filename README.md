# Subscriptions = Opps

A free web app that shows all of your subscriptions and their total cost in one place, warns you before renewals and price changes, and points you directly to where each one can be cancelled.

CSC 642: Human-Computer Interaction, San Francisco State University, Fall 2026, with Dr. Zainab Agha.

## Team

- Justin Pailano
- Nandha Sankar
- Bryan Bernardo
- Maaruf Shaikh

## Tech stack

This is a front-end web app that runs entirely in your browser. There is no backend server or database; your data is saved in the browser's `localStorage`.

| Layer | Tool | Why we used it |
|---|---|---|
| UI | React 19 | Reusable components keep controls consistent, and totals update as state changes |
| Language | TypeScript 6 | Catches mistakes in the subscription data before the app runs |
| Build and dev server | Vite 8 | Fast local server and a one-command setup |
| Navigation | React Router 7 | Real pages and back navigation |
| Data | `localStorage` with mock sample data | Keeps changes without needing a database |
| Styling | Plain CSS with variables | Mirrors the Figma color and type tokens |
| Icons | Lucide, plus service logos from open-source icon sets | Matches the icons in the prototype and makes services easy to recognize |
| Fonts | Instrument Sans and Bricolage Grotesque (Fontsource) | The prototype's fonts, bundled locally |
| Testing | Vitest | Tests the money, date and saved-data rules |

Development was AI-assisted with Claude Code, working from the team's Figma prototype and reports.

## How to run

### 1. Install the requirements

- [Node.js](https://nodejs.org/) **22.12 or newer** (npm is included). Check with `node -v`.
- [Git](https://git-scm.com/). Check with `git --version`.

### 2. Download and start the app

```bash
git clone https://github.com/Justin-Khyle/csc642-subscriptions-opps.git
cd csc642-subscriptions-opps
npm install
npm run dev
```

### 3. Use it

Your browser opens the app automatically. If it does not, visit the address printed in the terminal (usually http://localhost:5173). Press `Ctrl+C` in the terminal to stop it.

No account, database, API key or `.env` file is needed. The internet is only needed for the download, `npm install` and the external "official guide" links.

### Other commands

| Command | What it does |
|---|---|
| `npm test` | Runs the tests for totals, dates, validation, status changes and saved data |
| `npm run build` | Type-checks and builds into `dist/` |
| `npm run preview` | Serves that build locally |

### If something goes wrong

| Problem | Fix |
|---|---|
| `npm install` or `npm run dev` reports an unsupported engine or syntax error | Update Node.js to 22.12 or newer |
| The address is not 5173 | Another app is using that port. Open the address the terminal prints |
| The app shows old data | Select **Reset sample** under "Demo data" |

## Five-minute walkthrough

Use **Reset sample** (under "Demo data" in the sidebar, or at the top on small screens) to return to the starting state at any time.

1. **See spending and renewals.** On the Dashboard, check the monthly total, yearly projection, renewals in the next 7 days and the cost breakdown. Open **Renewal calendar** and select a dotted day.
2. **Add a subscription.** Select **Add subscription**, then **Canva**. Type letters into the price and save to see validation, then enter `155.88` and save. The confirmation appears and the totals update.
3. **Cancel one.** Open **Netflix**. Read **How to cancel**, select **Mark as cancelled** and confirm. It leaves your totals. **Undo cancellation** restores it.
4. **Find a plan.** On Subscriptions, search, sort, open **Filters**, select **Renewing this week** and switch between **Monthly** and **Yearly**.
5. **Manage one.** On a detail page, check the price-increase history (Netflix), edit the price, edit notes, change the reminder, or pause tracking.
6. **First use.** Select **Start empty**, then add your first subscription.

## Implemented features

- Dashboard with spending totals, upcoming renewals and a cost breakdown
- Add, edit, pause, cancel and undo subscriptions, with input validation and confirmation messages
- Search, filters, reminders, notes and a renewal calendar
- Cost history and cancellation steps for each subscription

## Limitations

- Sample data only, saved in one browser, with no accounts or server
- Reminders appear only inside the app, with no email or push notifications
- The app does not cancel or charge anything with providers
- A free trial ending soon is not listed in the Dashboard's next 7 days
- Pausing a free trial and resuming it brings it back as a paid plan

## Credits

Service logos come from [Simple Icons](https://github.com/simple-icons/simple-icons) (CC0), [SVG Logos](https://github.com/gilbarbara/logos) (CC0) and [Devicon](https://github.com/devicons/devicon) (MIT). The names and marks belong to their owners.
