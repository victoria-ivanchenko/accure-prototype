import { extraTags, type Plant } from '../../data/portfolio';
import { asset } from './icons';
import { UnitsTag } from './UnitsLivePopover';
import { PerformanceMetrics } from './PerformanceMetrics';
import { StationTable } from './StationTable';
import './PlantCard.css';

const ledAsset = { red: 'led-red.svg', yellow: 'led-yellow.svg', green: 'led-green.svg' };

type Summary = { icon: string; value: string; label: string };

// Collapsed and expanded rows show different alert summaries in the design.
const collapsedSummary: Summary[] = [
  { icon: 'plant-warning.svg', value: '5', label: 'warnings' },
  { icon: 'plant-bell.svg', value: '5', label: 'notifications' },
  { icon: 'plant-check.svg', value: '5', label: 'resolved' },
  { icon: 'plant-sparkle.svg', value: 'Locked', label: 'insights' },
];

const expandedSummary: Summary[] = [
  { icon: 'expanded-alert.svg', value: '5', label: 'alerts' },
  { icon: 'plant-check.svg', value: '5', label: 'resolved' },
  { icon: 'expanded-warning.svg', value: '5', label: 'warnings' },
  { icon: 'plant-sparkle.svg', value: 'Locked', label: 'insights' },
];

type PlantCardProps = {
  plant: Plant;
  expanded: boolean;
  onToggle: () => void;
  onOpenDevice: () => void;
};

export function PlantCard({ plant, expanded, onToggle, onOpenDevice }: PlantCardProps) {
  const summary = expanded ? expandedSummary : collapsedSummary;
  const detailsId = `${plant.id}-details`;

  const onRowClick = (event: React.MouseEvent<HTMLDivElement>) => {
    const target = event.target as HTMLElement;
    // Leave clicks on the row's own controls and its popover to them, and don't toggle after selecting text.
    if (target.closest('button, a, input, .units-popover')) return;
    if (window.getSelection()?.toString()) return;
    onToggle();
  };

  return (
    <section className={`plant${expanded ? ' is-expanded' : ''}`} aria-label={plant.name}>
      {/* The whole row opens and closes the plant; the toggle button stays for keyboard and screen reader users. */}
      <div className="plant__row" onClick={onRowClick}>
        <div className="plant__header">
          <div className="plant__label">
            <img src={asset(ledAsset[plant.led])} alt="" width={32} height={8} />
            <h2 className="plant__name">
              {plant.name} <span className="plant__capacity">{plant.capacity}</span>
            </h2>
            <img src={asset('info.svg')} alt="" width={20} height={20} />
          </div>
          <div className={`plant__tags${expanded ? ' plant__tags--narrow' : ''}`}>
            {plant.tags.map((tag) => (
              <span key={tag} className="tag">{tag}</span>
            ))}
            <UnitsTag label={plant.unitsTag} />
            {!expanded && extraTags[plant.id]?.map((tag) => <span key={tag} className="tag">{tag}</span>)}
          </div>
        </div>

        <ul className="plant__summary">
          {summary.map((item) => (
            <li key={item.label} aria-label={`${item.label}: ${item.value}`}>
              <img src={asset(item.icon)} alt="" width={24} height={24} />
              <span>{item.value}</span>
            </li>
          ))}
        </ul>

        <div className="plant__toggle-cell">
          <button
            type="button"
            className="icon-button"
            onClick={onToggle}
            aria-expanded={expanded}
            aria-controls={detailsId}
            aria-label={expanded ? `Collapse ${plant.name}` : `Show ${plant.name} stations`}
          >
            <img src={asset(expanded ? 'chevrons-down-up.svg' : 'table-2.svg')} alt="" width={24} height={24} />
          </button>
        </div>
      </div>

      {expanded && (
        <div className="plant__details" id={detailsId}>
          <PerformanceMetrics />
          <StationTable stations={plant.stations} onOpenDevice={onOpenDevice} />
        </div>
      )}
    </section>
  );
}
