# Weekly Tech Pulse

A responsive weekly check-in and emerging-technology evaluation dashboard.

## Run locally

No external packages are required.

```bash
npm start
```

Open `http://localhost:4173` in a browser.

## Features

- Submit team name, accomplishments, goals, blockers, and emerging tools
- Rate each evaluated tool from 1–5
- View submissions in a searchable dashboard
- View every submitted field in a detail dialog
- Persist submissions on the server in `submissions.json`
- Delete submissions and export all data as CSV

## Data persistence

The app stores data in `submissions.json` on the server, allowing submissions to persist across browser sessions and be shared by users connecting to the same deployment. If the API is unavailable, it falls back to browser `localStorage`.

## AI-assisted development

- Development tool: GitHub Copilot using the VS Code Copilot SDK
- AI improved: the responsive layout, local persistence design, form structure, dashboard statistics, CSV export, and validation behavior

### Representative AI prompts

- "Build a small web application for weekly team check-ins and emerging technology evaluations."
- "Create a responsive dashboard that shows submissions, team counts, tool counts, search, and CSV export."
- "Add required form fields for accomplishments, goals, blockers, tool details, and 1–5 tool ratings."
- "Ensure data persists across browser sessions and can be shared by different users."
- "Review the application for missing assignment requirements and fix any compliance gaps."

### Assignment submission checklist

- Live application: https://rawatlal.github.io/weekly-tech-pulse/
- Local application: run `npm start`, then open `http://localhost:4173`
- Source: the complete project directory
- Tutorial: see [TUTORIAL.md](./TUTORIAL.md) for the 1–2 paragraph walkthrough and [video script](./TUTORIAL_SCRIPT.js)
- Loom video: upload the recorded WebM to Loom when the local service is deployed publicly
- Loom instructions: see [LOOM_UPLOAD.md](./LOOM_UPLOAD.md)
- AI section: see [AI_USAGE.md](./AI_USAGE.md) for tools, prompts, and improvements
- Screenshots: `screenshots/dashboard.png`, `screenshots/form.png`, and `screenshots/details.png`
