import { useEffect, useMemo, useState } from 'react';
import { dateRanges, inverters, kpis, trends, type DateRange, type InverterId, type KpiKey } from '../data/inverter';
import { ListTopBar } from '../components/ListTopBar';
import { AssistantButton } from '../components/AssistantButton';
import { eventsAsset } from '../components/events/icons';
import { inverterAsset } from '../components/inverter/icons';
import { KpiTile } from '../components/inverter/KpiTile';
import { InverterPicker } from '../components/inverter/InverterPicker';
import { TrendChart } from '../components/inverter/TrendChart';
import { AvailabilityChart } from '../components/inverter/AvailabilityChart';
import './InverterPage.css';

const mean = (values: number[]) => values.reduce((sum, v) => sum + v, 0) / values.length;

/** #/inverter/dev shows the "In Development" frame, where the Lifetime Score is not available yet. */
const inDevelopmentView = () => window.location.hash.startsWith('#/inverter/dev');

export function InverterPage() {
  const [selectedKpi, setSelectedKpi] = useState<KpiKey>('reception');
  const [selected, setSelected] = useState<InverterId[]>(inverters.map((i) => i.id));
  const [range, setRange] = useState<DateRange>(90);
  const [devView, setDevView] = useState(inDevelopmentView);

  useEffect(() => {
    const onHash = () => setDevView(inDevelopmentView());
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  const tiles = useMemo(() => kpis.map((k) => (k.key === 'lifetime' && devView ? { ...k, inDevelopment: true } : k)), [devView]);

  // A KPI still in development has no data to chart: fall back to the first one.
  const active = tiles.find((k) => k.key === selectedKpi && !k.inDevelopment) ?? tiles[0];

  return (
    <div className="inverter">
      <ListTopBar
        title="Inverter Analytics"
        pill={<InverterPicker selected={selected} onChange={setSelected} />}
        actions={
          <label className="inverter__date">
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
        }
      />

      <main className="inverter__main" aria-label="Inverter analytics">
        <div className="inverter__kpis" role="group" aria-label="KPIs. Select one to chart it">
          {tiles.map((kpi) => (
            <KpiTile
              key={kpi.key}
              kpi={kpi}
              value={mean(selected.map((id) => kpi.latest[id]))}
              average={mean(selected.flatMap((id) => trends[kpi.key][id].slice(-range)))}
              selected={kpi.key === active.key}
              onSelect={() => !kpi.inDevelopment && setSelectedKpi(kpi.key)}
            />
          ))}
        </div>

        <div className="inverter__charts">
          <TrendChart kpi={active} range={range} selected={selected} />
          <AvailabilityChart selected={selected} />
        </div>

        <section className="inverter__details" aria-labelledby="kpi-details-title">
          <h2 id="kpi-details-title">KPI Details</h2>
          <ul aria-label={active.title}>
            {active.details.map((line) => (
              <li key={line}>
                <img src={inverterAsset('insight-dot.svg')} alt="" width={8} height={8} />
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
