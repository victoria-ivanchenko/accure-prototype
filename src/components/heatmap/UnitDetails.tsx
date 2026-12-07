import type { ReactNode } from 'react';
import { formatPercent, socOffset, type Status, type Unit } from '../../data/heatmap';
import { scoreColor } from '../../data/status';
import { DetailSections, LogsLink, ScoreBars, StatusChip } from '../systems/DetailSections';

type UnitDetailsProps = {
  unit: Unit;
  status: Status;
  /** The popover's title; with it the first section also shows the status. */
  heading?: ReactNode;
};

/** Logs, performance and specifications of a unit: the Systems panel's expanded row and the cell popover. */
export function UnitDetails({ unit, status, heading }: UnitDetailsProps) {
  const color = scoreColor[status];
  const offset = socOffset(unit);

  return (
    <DetailSections
      heading={heading}
      sections={[
        {
          rows: [
            ...(heading ? [['Status', <StatusChip status={status} />] as [string, ReactNode]] : []),
            ['Logs', <LogsLink count={unit.logs} />],
          ],
        },
        {
          title: 'Performance',
          rows: [
            ['Accure SOC', <ScoreBars value={unit.accureSoc} color={color} label={formatPercent(unit.accureSoc)} />],
            ['BMS SOC', <ScoreBars value={unit.bmsSoc} color={color} label={formatPercent(unit.bmsSoc)} />],
            ['SOC Offset', <span style={{ color: Math.abs(offset) > 5 ? 'var(--red-500)' : 'var(--soc-good)' }}>{formatPercent(offset, true)}</span>],
          ],
        },
        { title: 'Specifications', rows: unit.specs },
      ]}
    />
  );
}
