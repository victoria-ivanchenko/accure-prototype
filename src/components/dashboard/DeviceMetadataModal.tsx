import { deviceMetadata } from '../../data/portfolio';
import { asset } from './icons';
import { Modal } from './Modal';
import './DeviceMetadataModal.css';

export function DeviceMetadataModal({ onClose }: { onClose: () => void }) {
  return (
    <Modal title="Device details" width={470} onClose={onClose}>
      <div className="device">
        <div className="device__header">
          <div className="device__image">
            <img src={asset('device.png')} alt="" width={69} height={64} />
          </div>
          <div className="device__heading">
            <span className="device__category">{deviceMetadata.category}</span>
            <h2 className="device__name">{deviceMetadata.name}</h2>
            <span className="device__serial">{deviceMetadata.serial}</span>
          </div>
        </div>
        <h3 className="device__section">Gerätedetails</h3>
        <dl className="device__rows">
          {deviceMetadata.rows.map(([label, value]) => (
            <div key={label}>
              <dt>{label}</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>
      </div>
    </Modal>
  );
}
