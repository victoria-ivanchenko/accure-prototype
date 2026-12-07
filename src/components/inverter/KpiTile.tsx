import { formatKpi, type Kpi } from '../../data/inverter';
import { inverterAsset } from './icons';

type KpiTileProps = {
  kpi: Kpi;
  /** Mean of the selected inverters' latest values. */
  value: number;
  /** Range average, shown on tiles without stats (Lifetime Score). */
  average: number;
  selected: boolean;
  onSelect: () => void;
};

/** One of the seven KPI boxes; selecting it drives the trend chart and the KPI details. */
export function KpiTile({ kpi, value, average, selected, onSelect }: KpiTileProps) {
  const classes = ['kpi-tile', kpi.highlight && 'kpi-tile--highlight', selected && 'is-selected'].filter(Boolean).join(' ');
  const stats: [string, string][] = kpi.stats.length
    ? kpi.stats
    : [['Average', kpi.inDevelopment ? '-' : `${formatKpi(kpi, average)} ${kpi.unit}`]];

  return (
    <button type="button" className={classes} aria-pressed={selected} onClick={onSelect}>
      <span className="kpi-tile__head">
        <span className="kpi-tile__title">{kpi.title}</span>
        <span className="kpi-tile__stats">
          {stats.map(([label, stat]) => (
            <span key={label}>
              {label}: <b>{stat}</b>
            </span>
          ))}
        </span>
      </span>

      <span className="kpi-tile__foot">
        {kpi.inDevelopment ? (
          <>
            <span className="kpi-tile__value">-</span>
            <span className="kpi-tile__soon">
              <img src={inverterAsset('wrench.svg')} alt="" width={16} height={16} />
              Coming soon
            </span>
          </>
        ) : (
          <>
            <span className="kpi-tile__value">
              {formatKpi(kpi, value)}
              <small>{kpi.unit}</small>
            </span>
            <span className="kpi-tile__badge">latest</span>
          </>
        )}
      </span>
    </button>
  );
}
