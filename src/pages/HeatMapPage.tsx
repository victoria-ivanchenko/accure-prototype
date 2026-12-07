import { useMemo, useState } from 'react';
import { LAST_DATE, START_DATE, WEEKS, parameters, statuses, timelines, weekOf, type Parameter } from '../data/heatmap';
import { ListTopBar } from '../components/ListTopBar';
import { DateButton } from '../components/DateButton';
import { powerIcon } from '../components/power/icons';
import { alertsAsset } from '../components/alerts/icons';
import { eventsAsset } from '../components/events/icons';
import { heatmapAsset } from '../components/heatmap/icons';
import { MenuButton } from '../components/heatmap/MenuButton';
import { HeatMapGrid } from '../components/heatmap/HeatMapGrid';
import { SystemsPanel } from '../components/heatmap/SystemsPanel';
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
  const current = useMemo(() => statuses[parameter].map((row) => row[week]), [parameter, week]);

  return (
    <div className="heatmap">
      <ListTopBar
        title="Heat Map"
        pill={
          <button type="button" className="list-pill">
            <img src={powerIcon('map-pin')} alt="" width={24} height={24} />
            <span>Portfolio A</span>
            <img src={alertsAsset('chevron-down.svg')} alt="" width={20} height={20} />
          </button>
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

          <HeatMapGrid rows={rows} weeks={weeks} markedColumn={weeks.indexOf(week)} />
        </main>

        <SystemsPanel statuses={current} date={date} collapsed={collapsed} onCollapsedChange={setCollapsed} />
      </div>

    </div>
  );
}
