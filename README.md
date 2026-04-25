# vinayAI

ARIA Personal AI Agent command center.

ARIA is a local command center for the personal AI agent described in `codex_prompt_builder.html`.

## What is built

- Command dashboard for email, social media, office work, and personal assistant modules.
- Daily task operating board for morning, workday, personal, and evening routines.
- Local command runner that turns requests into draft actions.
- Approval queue with approve, edit, and reject flows.
- Automation controls for scheduled runs and module pausing.
- Prompt lab that regenerates deployment prompts from your profile.
- Settings for simulated connectors, approval rules, audit logs, and JSON export.

## Run locally

```bash
npm start
```

Open:

- `http://localhost:7000`
- `http://localhost:7000/agent`

Legacy huddle tracker:

- `http://localhost:7000/huddle`

Health check:

- `http://localhost:7000/health`

## Project structure

- `server.js` - local static server plus the existing travel proxy routes.
- `public/agent.html` - ARIA dashboard markup.
- `public/agent.css` - ARIA interface styling.
- `public/agent.js` - local agent simulation, approvals, prompt builder, and persistence.
- `public/huddle.html` - previous leadership huddle prototype.

## Notes

This version is a working local prototype. Live Gmail, Outlook, LinkedIn, Slack, Calendar, and workspace integrations will need OAuth credentials, API apps, token storage, and production approval policies before ARIA can send or publish real actions.
