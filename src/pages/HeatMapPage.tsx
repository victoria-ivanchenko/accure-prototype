import { useCallback, useMemo, useState } from 'react';
import { formatDate } from '../data/analytics';
import { LAST_DATE, START_DATE, WEEKS, formatPercent, parameters, socOffset, statuses, timelines, units, weekOf, type Parameter, type Status, type Unit } from '../data/heatmap';
import { ListTopBar } from '../components/ListTopBar';
import { NavPill } from '../components/nav/NavPill';
import { DateButton } from '../components/DateButton';
import { powerIcon } from '../components/power/icons';
import { alertsAsset } from '../components/alerts/icons';
import { eventsAsset } from '../components/events/icons';
import { heatmapAsset } from '../components/heatmap/icons';
import { MenuButton } from '../components/heatmap/MenuButton';
import { HeatMapGrid } from '../components/heatmap/HeatMapGrid';
import { UnitDetails } from '../components/heatmap/UnitDetails';
import { SystemsPanel } from '../components/systems/SystemsPanel';
import './HeatMapPage.css';

const timelineLabels = timelines.map((t) => t.label);
type TimelineLabel = (typeof timelineLabels)[number];

/** Heat Map (#/heatmap): weekly status of every unit for one parameter, with the Systems list on the right. */
export function HeatMapPage() {
  const [parameter, setParameter] = useState<Parameter>(parameters[0]);
  const [timeline, setTimeline] = useState<TimelineLabel>(timelineLabels[0]);
  // The design's date button shows Nov 9, 2025: the week the Systems list reports on.
  const [date, setDate] = useState(new Date(Date.UTC(2025, 10, 9)));
  const [collapsed, setCollapsed] = useState(false);

  const weekCount = timelines.find((t) => t.label === timeline)!.weeks;
  const weeks = useMemo(() => Array.from({ length: weekCount }, (_, i) => WEEKS - weekCount + i), [weekCount]);
  const rows = useMemo(() => statuses[parameter].map((row) => row.slice(WEEKS - weekCount)), [parameter, weekCount]);
  const week = weekOf(date);
  const [expanded, setExpanded] = useState<string | null>(null);

  // The Systems list reports each unit's status in the week of the top bar date.
  const items = useMemo(
    () => units.map((unit) => ({ ...unit, id: unit.code, status: statuses[parameter][unit.index][week] as Status })),
    [parameter, week],
  );
  const bmsSoc = useCallback((unit: Unit) => unit.bmsSoc, []);

  return (
    <div className="heatmap">
      <ListTopBar
        title="Heat Map"
        pill={
          <NavPill className="list-pill">
            <img src={powerIcon('map-pin')} alt="" width={24} height={24} />
            <span>Portfolio A</span>
            <img src={alertsAsset('chevron-down.svg')} alt="" width={20} height={20} />
          </NavPill>
        }
        actions={<DateButton value={date} onChange={setDate} min={START_DATE.toISOString().slice(0, 10)} max={LAST_DATE.toISOString().slice(0, 10)} />}
      />

      <div className="heatmap__body">
        <main className="heatmap__main" aria-labelledby="heatmap-title">
          <div className="heatmap__toolbar">
            <MenuButton
              name="Parameter"
              label={parameter}
              icon={<img src={eventsAsset('filter.svg')} alt="" width={16} height={16} />}
              options={parameters}
              value={parameter}
              onChange={setParameter}
            />
            <MenuButton
              name="Timeline"
              label="Timeline analysis"
              trailing={<img src={heatmapAsset('chevron-down.svg')} alt="" width={16} height={16} />}
              options={timelineLabels}
              value={timeline}
              onChange={setTimeline}
              align="end"
            />
          </div>

          <h1 id="heatmap-title" className="heatmap__title">
            Heat Map
          </h1>

          <HeatMapGrid
            rows={rows}
            weeks={weeks}
            markedColumn={weeks.indexOf(week)}
            onSelectUnit={(row) => {
              setCollapsed(false);
              setExpanded(units[row].code);
            }}
          />
        </main>

        <SystemsPanel
          items={items}
          sortLabel="BMS SOC"
          sortValue={bmsSoc}
          renderDetails={(unit) => <UnitDetails unit={unit} status={unit.status} />}
          csv={{
            filename: `systems-${date.toISOString().slice(0, 10)}.csv`,
            header: ['Unit', 'Name', `Status (${formatDate(date)})`, 'Accure SOC', 'BMS SOC', 'SOC Offset', 'Log entries', ...units[0].specs.map(([label]) => label)],
            row: (u) => [u.code, u.name, u.status, formatPercent(u.accureSoc), formatPercent(u.bmsSoc), formatPercent(socOffset(u), true), u.logs, ...u.specs.map(([, v]) => v)],
          }}
          expanded={expanded}
          onExpandedChange={setExpanded}
          collapsed={collapsed}
          onCollapsedChange={setCollapsed}
        />
      </div>

    </div>
  );
}
