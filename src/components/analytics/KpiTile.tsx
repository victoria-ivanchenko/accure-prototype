import { formatKpi, type Kpi } from '../../data/analytics';
import { analyticsAsset } from './icons';

type KpiTileProps = {
  kpi: Kpi;
  /** Mean of the selected entities' latest values. */
  value: number;
  /** Range average, shown on tiles with `showAverage` (Inverter "Lifetime Score"). */
  average: number;
  tagStyle: 'badge' | 'pill';
  selected: boolean;
  onSelect: () => void;
};

/** One of the seven KPI boxes; selecting it drives the trend chart and the details card. */
export function KpiTile({ kpi, value, average, tagStyle, selected, onSelect }: KpiTileProps) {
  const classes = ['kpi-tile', kpi.highlight && 'kpi-tile--highlight', selected && 'is-selected'].filter(Boolean).join(' ');
  const stats: [string, string][] = kpi.showAverage
    ? [['Average', kpi.inDevelopment ? '-' : `${formatKpi(kpi, average)} ${kpi.unit}`]]
    : kpi.stats;

  return (
    <button type="button" className={classes} aria-pressed={selected} onClick={onSelect}>
      <span className="kpi-tile__head">
        <span className="kpi-tile__title">{kpi.title}</span>
        {stats.length > 0 && (
          <span className="kpi-tile__stats">
            {stats.map(([label, stat]) => (
              <span key={label}>
                {label}: <b>{stat}</b>
              </span>
            ))}
          </span>
        )}
      </span>

      <span className="kpi-tile__foot">
        {kpi.inDevelopment ? (
          <>
            <span className="kpi-tile__value">-</span>
            <span className="kpi-tile__soon">
              <img src={analyticsAsset('wrench.svg')} alt="" width={16} height={16} />
              Coming soon
            </span>
          </>
        ) : (
          <>
            <span className="kpi-tile__value">
              {formatKpi(kpi, value)}
              {kpi.unit && <small>{kpi.unit}</small>}
            </span>
            <span className={`kpi-tile__tag kpi-tile__tag--${tagStyle}`}>{kpi.tag}</span>
          </>
        )}
      </span>
    </button>
  );
}
