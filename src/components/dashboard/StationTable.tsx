import { Fragment, useState } from 'react';
import type { Quantity, Station } from '../../data/portfolio';
import { asset } from './icons';
import { OpenInMenu } from './OpenInMenu';
import './StationTable.css';

const stationLed = { red: 'led-red.svg', yellow: 'station-led-yellow.svg', green: 'station-led-green.svg' };

function Value({ q }: { q: Quantity }) {
  if (!q.unit) return <span className="qty qty--plain">{q.value}</span>;
  return (
    <span className="qty">
      <b>{q.value}</b> <small>{q.unit}</small>
    </span>
  );
}

function FilterButton({ label }: { label: string }) {
  return (
    <button type="button" className="station-list__filter">
      {label}
      <span className="station-list__chevron">
        <img src={asset('filter-chevron.svg')} alt="" width={7.35997} height={4.15995} />
      </span>
    </button>
  );
}

type StationTableProps = { stations: Station[]; onOpenDevice: () => void };

export function StationTable({ stations, onOpenDevice }: StationTableProps) {
  // Sub Station 2 starts open, as in the design.
  const [open, setOpen] = useState<Set<string>>(() => new Set(stations[1] ? [stations[1].id] : []));

  const toggle = (id: string) =>
    setOpen((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });

  return (
    <div className="station-list">
      <div className="station-list__bar">
        <h3 className="station-list__title">Station List</h3>
        <div className="station-list__filters">
          <FilterButton label="All States" />
          <FilterButton label="By Stations" />
        </div>
      </div>

      <div className="station-table" role="table" aria-label="Stations">
        <div className="station-table__row station-table__row--head" role="row">
          <div role="columnheader">Station</div>
          <div role="columnheader">Units reporting</div>
          <div role="columnheader">Throughput In (MWh)</div>
          <div role="columnheader">Throughput out (MWh)</div>
          <div role="columnheader">Alerts</div>
        </div>

        {stations.map((station) => {
          const isOpen = open.has(station.id);
          return (
            <Fragment key={station.id}>
              <div className="station-table__row" role="row">
                <div role="cell" className="station-table__name">
                  <img src={asset(stationLed[station.led])} alt="" width={32} height={8} />
                  <span>{station.name}</span>
                </div>
                <div role="cell" className="station-table__strong">{station.unitsReporting}</div>
                <div role="cell"><Value q={station.throughputIn} /></div>
                <div role="cell"><Value q={station.throughputOut} /></div>
                <div role="cell" className="station-table__alerts">
                  <div className="station-table__counts">
                    <span aria-label={`${station.warnings} warnings`}>
                      <span className="station-table__icon"><img src={asset('station-warning.svg')} alt="" width={17.5132} height={15.845} /></span>
                      {station.warnings}
                    </span>
                    <span aria-label={`${station.insights} insights`}>
                      <span className="station-table__icon"><img src={asset('station-sparkle.svg')} alt="" width={15.8333} height={15.832} /></span>
                      {station.insights}
                    </span>
                  </div>
                  <div className="station-table__actions">
                    <OpenInMenu subject={station.name} />
                    <button
                      type="button"
                      className={`icon-button station-table__expand${isOpen ? ' is-open' : ''}`}
                      onClick={() => toggle(station.id)}
                      aria-expanded={isOpen}
                      aria-label={`${isOpen ? 'Hide' : 'Show'} ${station.name} battery enclosures`}
                    >
                      <img src={asset('chevron-down.svg')} alt="" width={20} height={20} />
                    </button>
                  </div>
                </div>
              </div>

              {isOpen &&
                station.enclosures.map((enc) => (
                  <div key={enc.id} className="enclosure-row" role="row">
                    <div role="cell" className="enclosure-row__name">
                      <img src={asset('enclosure-led-green.svg')} alt="" width={32} height={8} />
                      <span>{enc.name}</span>
                    </div>
                    <div role="cell" className="enclosure-row__details">
                      <div className="enclosure-row__facts">
                        <span>Live: <b>{enc.live ? 'Yes' : 'No'}</b></span>
                        <span>Available energy <Value q={enc.availableEnergy} /></span>
                        <span>State of charge (SoC) <Value q={enc.stateOfCharge} /></span>
                        <span>Regainable energy <Value q={enc.regainableEnergy} /></span>
                      </div>
                      <button type="button" className="icon-button" onClick={onOpenDevice} aria-label={`${enc.name} device details`}>
                        <img src={asset('more-vertical.svg')} alt="" width={16} height={16} />
                      </button>
                    </div>
                  </div>
                ))}
            </Fragment>
          );
        })}
      </div>
    </div>
  );
}
