# Accure prototype

Coded prototype of the ACCURE x SMA screens, built with Vite, React and TypeScript.

## Screens

- **Login** (`#/`): default, focused, filled and error states (Figma node `13171:36642`). Signing in opens the dashboard: any valid email and password work (there is no backend), or click **Log in with the demo account** for a one-click sign-in.
- **Portfolio Overview** (`#/dashboard`, Figma node `13680:16703`):
  - plant list that expands into performance metrics and a station table, with battery enclosures under each station
  - "Units reporting" popover, "Open in" row menu, notification banner and notification centre
  - device details and Export Report modals, collapsible sidebar

## Run

```bash
npm install
npm run dev
```
