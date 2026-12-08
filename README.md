# Accure prototype

Coded prototype of the ACCURE x SMA screens, built with Vite, React and TypeScript.

## Screens

- **Login** (`#/`): default, focused, filled and error states (Figma node `13171:36642`). Signing in opens the dashboard: any valid email and password work (there is no backend), and the form starts filled with a demo account (demo@accure.io / demo1234), so just press Login.
- **Portfolio Overview** (`#/dashboard`, Figma node `13680:16703`):
  - plant list that expands into performance metrics and a station table, with battery enclosures under each station
  - "Units reporting" popover, "Open in" row menu, notification banner and notification centre
  - device details and Export Report modals, collapsible sidebar
- **Data Explorer** (`#/power`, Figma nodes `6836:13658` and `14077:53735`; open it from **Data Explorer** in the sidebar):
  - the site / container pill opens a navigation tree with search, Select All and per-site checkboxes
  - pin the tree to keep it docked on the left; **Display 10/10** (or **Show filters** below 1280px) opens the Parameters panel
  - parameter rows toggle systems 1, 2, 3 or All, and the panel title counts the selected parameters
  - the chart plots the selected parameters with one y-axis per unit, up to three; a fourth unit is blocked with a "No free axis" alert
  - line, scatter and bar views; hover or use the arrow keys for values; hover a legend entry to highlight it, click to hide it
  - the tab on the right edge opens the Context Module: CSV, PDF and JPG downloads, similar alerts, system logs and related tasks
- **Alerts** (`#/alerts`, Figma node `14039:40289`; open it from **Alerts** in the sidebar):
  - one table per site; System ID, device and Status stay pinned while the other columns scroll sideways
  - click a header to sort (descending, ascending, off); drag a header, or focus its handle and use the arrow keys, to reorder columns
  - click a row to open the alert overview on the right: root cause, stack temperature chart, details, logs and **Create Ticket**
- **Tickets** (`#/tickets`, Figma node `14039:44524`; open it from **Tickets** in the sidebar):
  - one table per plant with done checkboxes, priority and state tags; click a header to sort
  - **+** next to a plant adds a ticket and opens it
  - click a ticket to open Ticket Details: status, priority, due date, assignee, fix category and hours update the row; **Create SMA Service Ticket** sets the type and assignee
- **Event Logs** (`#/events`, Figma node `14051:8247`; open it from **Event Logs** in the sidebar):
  - **Filter** opens the Battery / PCS / Other dropdown (PCS is on at start, as in the design); **Export CSV** downloads the filtered events
  - click a header to sort; choose 10, 25 or 50 rows per page and move between pages
  - click an event to open its details on the right, with **Create Ticket**
- **Documents** (`#/documents`, Figma node `14051:14477`; open it from **Documents** in the sidebar):
  - the red notice expands into the missing documents; each upload button opens **Upload document** filled in for that document
  - **Upload a document** opens the same panel: pick or drop a file (up to 100 MB), then upload; the new document goes to the top of the table and leaves the missing list
  - **Sort** picks a column (headers sort too), the search button filters by file name, and hovering a row shows copy link, download and the assistant button
  - click a document to preview it: page and zoom controls on the left, editable details and **Save** on the right; a copied link (`#/documents/<id>`) opens the preview
- **Inverter Analytics** (`#/inverter`, Figma node `14051:17238`; open it from **Inverter** under Monitoring in the sidebar):
  - select a KPI tile to chart it in **Trend Analysis** and explain it in **KPI Details**; hover the chart for the values of each day
  - the inverter pill picks Inverter 01, Inverter 02 or both (tiles show the mean of the selected ones); the date button switches between the last 7, 30 and 90 days
  - hover a bar segment in **Inverter Online (Latest)** for its hours; `#/inverter/dev` shows the "In Development" frame, where Lifetime Score is **Coming soon**
- **Battery** (`#/battery`, Figma node `14051:18420`; open it from **Battery** under Monitoring in the sidebar):
  - the same layout as Inverter Analytics, for Plant A and Plant B: select a KPI tile to chart it and read its **Key Insights & Recommendations**
  - the date button moves the last day of the 30-day trend (Nov 9, 2025 back to mid-September); hover **Available Energy** for the MWh of each segment
- **Heat Map** (`#/heatmap`, Figma node `14051:30940`; open it from **Heat Map** in the sidebar):
  - one row per inverter, one column per week: click a cell, or focus the grid and use the arrow keys and Enter, to see its status, logs, SOC and specifications
  - the parameter button switches the KPI the colours show; **Timeline analysis** shows the last 12, 6 or 3 months
  - the date button picks the week the **Systems** list reports on (outlined in the grid); expand a system for its details, sort by unit or BMS SOC, download the list as CSV or hide the panel
- **Site Map** (`#/sitemap`, Figma node `14051:49011`; open it from **Site Map** in the sidebar):
  - Site A, its stations, inverters, battery enclosures and racks as a tree: the eye button under a card shows or hides the units below it, the chevron shows or hides the card's values
  - **Expand all** / **Collapse all** shows or hides the values on every card; drag (or use the arrow keys) to pan, scroll or use the zoom buttons to zoom
  - click a card to open it in the **Systems** list, or open a row in the list to find its card on the map; the list sorts by alert state or unit and downloads as CSV

## Run

```bash
npm install
npm run dev
```
