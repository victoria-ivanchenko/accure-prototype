import { useEffect, useMemo, useState } from 'react';
import { dateRanges, TREND_DAYS, type AnalyticsConfig, type DateRange } from '../data/analytics';
import { inverterAnalytics } from '../data/inverter';
import { batteryAnalytics } from '../data/battery';
import { ListTopBar } from '../components/ListTopBar';
import { AssistantButton } from '../components/AssistantButton';
import { DateButton } from '../components/DateButton';
import { eventsAsset } from '../components/events/icons';
import { analyticsAsset } from '../components/analytics/icons';
import { KpiTile } from '../components/analytics/KpiTile';
import { EntityPicker } from '../components/analytics/EntityPicker';
import { TrendChart } from '../components/analytics/TrendChart';
import { BreakdownChart } from '../components/analytics/BreakdownChart';
import './AnalyticsPage.css';

const mean = (values: number[]) => values.reduce((sum, v) => sum + v, 0) / values.length;
const DAY = 86_400_000;
const isoDay = (date: Date) => date.toISOString().slice(0, 10);

/** Inverter Analytics (#/inverter) and Battery (#/battery): KPI tiles, trend, breakdown and details. */
export function AnalyticsPage({ config }: { config: AnalyticsConfig }) {
  const { entities, kpis, trends } = config;
  const devHash = `${config.route}/dev`;
  const inDevelopmentView = () => Boolean(config.devKpi) && window.location.hash.startsWith(devHash);

  const [selectedKpi, setSelectedKpi] = useState(kpis[0].key);
  const [selected, setSelected] = useState<string[]>(entities.map((e) => e.id));
  const [range, setRange] = useState<DateRange>(config.defaultRange);
  const [endDate, setEndDate] = useState(config.endDate);
  const [devView, setDevView] = useState(inDevelopmentView);

  useEffect(() => {
    const onHash = () => setDevView(inDevelopmentView());
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, [config]);

  const tiles = useMemo(() => kpis.map((k) => (k.key === config.devKpi && devView ? { ...k, inDevelopment: true } : k)), [kpis, config.devKpi, devView]);

  // A KPI still in development has no data to chart: fall back to the first one.
  const active = tiles.find((k) => k.key === selectedKpi && !k.inDevelopment) ?? tiles[0];

  // The date button moves the end of the window back in time; the generated history covers 90 days.
  const offset = Math.round((config.endDate.getTime() - endDate.getTime()) / DAY);
  const windowOf = (values: number[]) => values.slice(0, values.length - offset).slice(-range);
  const trendOf = (key: string) => Object.fromEntries(entities.map((e) => [e.id, windowOf(trends[key][e.id])]));
  const latestOf = (key: string, id: string) => windowOf(trends[key][id]).at(-1)!;

  const earliest = new Date(config.endDate.getTime() - (TREND_DAYS - range) * DAY);

  return (
    <div className="analytics">
      <ListTopBar
        title={config.title}
        pill={<EntityPicker entities={entities} noun={config.entityNoun} selected={selected} onChange={setSelected} />}
        actions={
          config.dateControl === 'range' ? (
            <label className="analytics__date">
              <img src={eventsAsset('calendar.svg')} alt="" width={16} height={16} />
              <span className="visually-hidden">Date range</span>
              <select value={range} onChange={(e) => setRange(Number(e.target.value) as DateRange)}>
                {dateRanges.map((r) => (
                  <option key={r} value={r}>
                    Last {r} days
                  </option>
                ))}
              </select>
            </label>
          ) : (
            <DateButton
              value={endDate}
              min={isoDay(earliest)}
              max={isoDay(config.endDate)}
              onChange={(date) => setEndDate(new Date(Math.min(config.endDate.getTime(), Math.max(earliest.getTime(), date.getTime()))))}
            />
          )
        }
      />

      <main className="analytics__main" aria-label={config.title}>
        <div className="analytics__kpis" role="group" aria-label="KPIs. Select one to chart it">
          {tiles.map((kpi) => (
            <KpiTile
              key={kpi.key}
              kpi={kpi}
              tagStyle={config.tagStyle}
              value={mean(selected.map((id) => latestOf(kpi.key, id)))}
              average={mean(selected.flatMap((id) => windowOf(trends[kpi.key][id])))}
              selected={kpi.key === active.key}
              onSelect={() => !kpi.inDevelopment && setSelectedKpi(kpi.key)}
            />
          ))}
        </div>

        <div className="analytics__charts">
          <TrendChart kpi={active} entities={entities} trend={trendOf(active.key)} range={range} endDate={endDate} selected={selected} />
          <BreakdownChart breakdown={config.breakdown} entities={entities} selected={selected} />
        </div>

        <section className="analytics__details" aria-labelledby="analytics-details-title">
          <h2 id="analytics-details-title">{config.detailsTitle}</h2>
          <ul aria-label={active.title}>
            {active.details.map((line) => (
              <li key={line}>
                <img src={analyticsAsset('insight-dot.svg')} alt="" width={8} height={8} />
                {line}
              </li>
            ))}
          </ul>
        </section>
      </main>

      <AssistantButton />
    </div>
  );
}

export const InverterPage = () => <AnalyticsPage key="inverter" config={inverterAnalytics} />;
export const BatteryPage = () => <AnalyticsPage key="battery" config={batteryAnalytics} />;
