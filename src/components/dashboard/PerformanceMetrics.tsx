import { performanceMetrics } from '../../data/portfolio';
import { asset } from './icons';
import './PerformanceMetrics.css';

export function PerformanceMetrics() {
  return (
    <dl className="metrics">
      {performanceMetrics.map((metric) => (
        <div key={metric.label} className="metrics__cell">
          <dt>{metric.label}</dt>
          <dd>{metric.value}</dd>
        </div>
      ))}
      <div className="metrics__cell">
        <dt>Daily Sun Path</dt>
        <dd className="sun-path">
          <span className="sun-path__time">
            <img src={asset('sunrise.svg')} alt="Sunrise" width={16} height={16} />
            6:58
          </span>
          <span className="sun-path__track" role="meter" aria-valuemin={0} aria-valuemax={70} aria-valuenow={40} aria-label="Daylight elapsed">
            <span className="sun-path__progress" />
          </span>
          <span className="sun-path__time">
            <img src={asset('sunset.svg')} alt="Sunset" width={16} height={16} />
            19:42
          </span>
        </dd>
      </div>
    </dl>
  );
}
