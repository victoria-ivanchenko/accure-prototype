import { useCallback, useState } from 'react';
import { initialNotifications, plants } from '../data/portfolio';
import { Sidebar } from '../components/dashboard/Sidebar';
import { TopBar } from '../components/dashboard/TopBar';
import { Hero } from '../components/dashboard/Hero';
import { PlantCard } from '../components/dashboard/PlantCard';
import { NotificationBanner } from '../components/dashboard/NotificationBanner';
import { NotificationCenter } from '../components/dashboard/NotificationCenter';
import { DeviceMetadataModal } from '../components/dashboard/DeviceMetadataModal';
import { ExportReportModal } from '../components/dashboard/ExportReportModal';
import { asset } from '../components/dashboard/icons';
import './DashboardPage.css';

type Dialog = 'none' | 'export' | 'device';

export function DashboardPage() {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [expanded, setExpanded] = useState<Set<string>>(new Set());
  const [banner, setBanner] = useState<string | null>('Update the firmware to ...');
  const [notifications, setNotifications] = useState(initialNotifications);
  const [centerOpen, setCenterOpen] = useState(false);
  const [dialog, setDialog] = useState<Dialog>('none');

  const closeDialog = useCallback(() => setDialog('none'), []);
  const closeCenter = useCallback(() => setCenterOpen(false), []);

  const togglePlant = (id: string) =>
    setExpanded((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });

  return (
    <div className="dashboard">
      {sidebarOpen && <Sidebar onClose={() => setSidebarOpen(false)} />}

      <div className="dashboard__main">
        <TopBar
          sidebarOpen={sidebarOpen}
          onOpenSidebar={() => setSidebarOpen(true)}
          onExport={() => setDialog('export')}
          notificationsOpen={centerOpen}
          onToggleNotifications={() => setCenterOpen((v) => !v)}
        />
        {centerOpen && (
          <NotificationCenter
            notifications={notifications}
            onReadAll={() => setNotifications((list) => list.map((n) => ({ ...n, read: true })))}
            onClose={closeCenter}
          />
        )}

        <div className="dashboard__stage">
          {banner && <NotificationBanner message={banner} onDismiss={() => setBanner(null)} />}
          <Hero />
        </div>

        <main className="dashboard__content">
          <div className="plant-list">
            {plants.map((plant) => (
              <PlantCard
                key={plant.id}
                plant={plant}
                expanded={expanded.has(plant.id)}
                onToggle={() => togglePlant(plant.id)}
                onOpenDevice={() => setDialog('device')}
              />
            ))}
          </div>
          <button type="button" className="outline-button" onClick={() => setDialog('export')}>
            <img src={asset('export.svg')} alt="" width={16} height={16} />
            Export Report
          </button>
        </main>
      </div>

      {dialog === 'device' && <DeviceMetadataModal onClose={closeDialog} />}
      {dialog === 'export' && (
        <ExportReportModal
          onClose={closeDialog}
          onExported={(name) => {
            setDialog('none');
            setBanner(`Report for ${name} requested. It will be emailed to thomas.becker@company.com.`);
          }}
        />
      )}
    </div>
  );
}
