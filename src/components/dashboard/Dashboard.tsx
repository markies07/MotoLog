'use client';

import { useEffect, useState } from 'react';
import { Plus } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { useGarage } from '@/hooks/useGarage';
import { readImageAsDataUrl } from '@/lib/image';
import { sendDailyReminder } from '@/lib/notifications';
import { expiryStatus } from '@/lib/papers';
import { MaintenanceItem, Motorcycle } from '@/types';
import AiTab from '../ai/AiTab';
import ExpensesTab from '../expenses/ExpensesTab';
import FuelTab from '../fuel/FuelTab';
import LoginScreen from '../LoginScreen';
import MotorcycleLogo from '../MotorcycleLogo';
import AddMotorcycleModal from '../modals/AddMotorcycleModal';
import DeleteMotorcycleModal from '../modals/DeleteMotorcycleModal';
import EditItemModal from '../modals/EditItemModal';
import FuelModal from '../modals/FuelModal';
import LogMaintenanceModal from '../modals/LogMaintenanceModal';
import OdometerModal from '../modals/OdometerModal';
import PreRideChecklistModal from '../modals/PreRideChecklistModal';
import ScheduleSettingsModal from '../modals/ScheduleSettingsModal';
import VehicleInfoModal from '../modals/VehicleInfoModal';
import { BottomNav, TabId, TopTabs } from '../nav/AppTabs';
import PapersTab from '../papers/PapersTab';
import AppHeader from './AppHeader';
import { DbErrorBanner, PapersBanner, ReminderBanner } from './Banners';
import DashboardSkeleton from './DashboardSkeleton';
import HistoryPage from './HistoryPage';
import HistoryTable from './HistoryTable';
import MaintenanceSchedule from './MaintenanceSchedule';
import MotorcyclePanel from './MotorcyclePanel';
import ServiceHistoryPrint from './ServiceHistoryPrint';

type ModalState =
  | { kind: 'odometer' }
  | { kind: 'log'; item: MaintenanceItem }
  | { kind: 'addMotorcycle' }
  | { kind: 'deleteMotorcycle'; motorcycle: Motorcycle }
  | { kind: 'vehicleInfo' }
  | { kind: 'settings' }
  | { kind: 'editItem'; item: MaintenanceItem }
  | { kind: 'fuel' }
  | { kind: 'checklist' }
  | null;

export default function Dashboard() {
  const { user, authLoading, signInWithGoogle, signOut } = useAuth();
  const [signInLoading, setSignInLoading] = useState(false);
  const garage = useGarage(user?.uid ?? null);
  const [modal, setModal] = useState<ModalState>(null);
  const [tab, setTab] = useState<TabId>('maintenance');
  const [showFullHistory, setShowFullHistory] = useState(false);
  const changeTab = (next: TabId) => {
    setTab(next);
    setShowFullHistory(false);
  };
  const closeModal = () => setModal(null);

  const { activeMotorcycle, maintenanceItems, logs, fuelLogs, profile, loading } = garage;

  useEffect(() => {
    if (!loading && activeMotorcycle) {
      sendDailyReminder(activeMotorcycle, maintenanceItems, profile).catch(err => console.error('Reminder failed:', err));
    }
  }, [loading, activeMotorcycle, maintenanceItems, profile]);

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ background: 'var(--background)' }}>
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 rounded-full border-4 border-[var(--accent)] border-t-transparent animate-spin" />
          <p className="text-sm font-medium" style={{ color: 'var(--text-secondary)' }}>Loading…</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <LoginScreen
        onSignIn={async () => {
          setSignInLoading(true);
          try { await signInWithGoogle(); } finally { setSignInLoading(false); }
        }}
        loading={signInLoading}
      />
    );
  }

  const maintenanceTotal = logs.reduce((sum, log) => sum + (log.cost || 0), 0);
  const fuelTotal = fuelLogs.reduce((sum, f) => sum + (f.totalCost || 0), 0);
  const openLog = (item: MaintenanceItem) => setModal({ kind: 'log', item });

  const paperDates = [activeMotorcycle?.registrationExpiry, activeMotorcycle?.insuranceExpiry, profile.licenseExpiry];
  const papersNeedAttention = paperDates.some(d => ['expired', 'soon'].includes(expiryStatus(d).level));

  const handleDeleteItem = async (itemId: string) => {
    if (!confirm('Delete this maintenance item and all its logs?')) return;
    await garage.deleteMaintenanceItem(itemId);
  };

  const handleDeleteLog = async (logId: string) => {
    if (!confirm('Delete this maintenance entry?')) return;
    await garage.deleteLog(logId);
  };

  const handleDeleteFuel = async (logId: string) => {
    if (!confirm('Delete this fuel entry?')) return;
    await garage.deleteFuelLog(logId);
  };

  const handlePhotoSelected = async (file: File) => {
    try {
      await garage.updateMotorcycleImage(await readImageAsDataUrl(file));
    } catch (err) {
      console.error('Failed to update image:', err);
    }
  };

  const lastFuel = [...fuelLogs].sort((a, b) => b.odo - a.odo)[0];

  return (
    <>
      {/* w-full: <body> is a flex column, so without it this container shrinks to its content (e.g. the loading skeleton) */}
      <div className="w-full max-w-6xl mx-auto px-3 py-4 sm:px-6 md:px-8 md:py-8 bottom-nav-spacer no-print" style={{ overflowX: 'hidden' }}>
        {garage.dbError && <DbErrorBanner message={garage.dbError} onDismiss={garage.dismissDbError} />}

        {activeMotorcycle && (
          <ReminderBanner motorcycle={activeMotorcycle} items={maintenanceItems} onLogNow={openLog} />
        )}

        <AppHeader
          user={user}
          motorcycles={garage.motorcycles}
          activeMotorcycle={activeMotorcycle}
          onSelectMotorcycle={garage.selectMotorcycle}
          onAddMotorcycle={() => setModal({ kind: 'addMotorcycle' })}
          onDeleteMotorcycle={motorcycle => setModal({ kind: 'deleteMotorcycle', motorcycle })}
          onSignOut={signOut}
          onRemindersEnabled={() => {
            if (activeMotorcycle) sendDailyReminder(activeMotorcycle, maintenanceItems, profile);
          }}
        />

        {activeMotorcycle && !loading && (
          <TopTabs active={tab} onChange={changeTab} alerts={{ papers: papersNeedAttention }} />
        )}

        {loading ? (
          <DashboardSkeleton />
        ) : activeMotorcycle ? (
          <>
            {tab === 'maintenance' && showFullHistory && (
              <HistoryPage
                motorcycle={activeMotorcycle}
                logs={logs}
                onBack={() => setShowFullHistory(false)}
                onDelete={handleDeleteLog}
                onExport={() => window.print()}
              />
            )}
            {tab === 'maintenance' && !showFullHistory && (
              <>
                {papersNeedAttention && <PapersBanner onOpen={() => changeTab('papers')} />}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <MotorcyclePanel
                    motorcycle={activeMotorcycle}
                    onPhotoSelected={handlePhotoSelected}
                    onUpdateOdometer={() => setModal({ kind: 'odometer' })}
                    onShowInfo={() => setModal({ kind: 'vehicleInfo' })}
                  />
                  <MaintenanceSchedule
                    items={maintenanceItems}
                    currentOdo={activeMotorcycle.currentOdo}
                    onOpenSettings={() => setModal({ kind: 'settings' })}
                    onOpenChecklist={() => setModal({ kind: 'checklist' })}
                    onEdit={item => setModal({ kind: 'editItem', item })}
                    onDelete={handleDeleteItem}
                    onLog={openLog}
                  />
                  <HistoryTable
                    logs={logs}
                    onDelete={handleDeleteLog}
                    onExport={() => window.print()}
                    onViewAll={() => {
                      setShowFullHistory(true);
                      window.scrollTo({ top: 0 });
                    }}
                  />
                </div>
              </>
            )}
            {tab === 'fuel' && (
              <FuelTab fuelLogs={fuelLogs} onAdd={() => setModal({ kind: 'fuel' })} onDelete={handleDeleteFuel} />
            )}
            {tab === 'expenses' && (
              <ExpensesTab logs={logs} fuelLogs={fuelLogs} currentOdo={activeMotorcycle.currentOdo} />
            )}
            {tab === 'papers' && (
              <PapersTab
                key={activeMotorcycle.id}
                motorcycle={activeMotorcycle}
                profile={profile}
                onUpdateMotorcycle={garage.updateMotorcycleDetails}
                onSaveProfile={garage.saveProfile}
              />
            )}
            {tab === 'ai' && (
              <AiTab motorcycle={activeMotorcycle} items={maintenanceItems} logs={logs} fuelLogs={fuelLogs} />
            )}
          </>
        ) : (
          <div className="card max-w-sm mx-auto p-12 text-center space-y-5 animate-in">
            <div className="flex justify-center mb-2">
              <MotorcycleLogo />
            </div>
            <div>
              <h2 className="text-xl font-bold mb-1" style={{ color: 'var(--text-primary)' }}>
                Welcome to MotoLog
              </h2>
              <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
                Add your first motorcycle to start tracking maintenance cycles.
              </p>
            </div>
            <button onClick={() => setModal({ kind: 'addMotorcycle' })} className="btn-primary w-full justify-center py-3 cursor-pointer">
              <Plus className="w-5 h-5" /> Add Your First Motorcycle
            </button>
          </div>
        )}

        {modal?.kind === 'addMotorcycle' && (
          <AddMotorcycleModal onClose={closeModal} onSave={async (data, schedule) => {
            await garage.addMotorcycle(data, schedule);
            changeTab('maintenance');
          }} />
        )}

        {modal?.kind === 'deleteMotorcycle' && (
          <DeleteMotorcycleModal
            motorcycle={modal.motorcycle}
            onClose={closeModal}
            onDelete={() => garage.deleteMotorcycle(modal.motorcycle.id)}
          />
        )}

        {activeMotorcycle && modal?.kind === 'odometer' && (
          <OdometerModal motorcycle={activeMotorcycle} onClose={closeModal} onSave={garage.updateOdometer} />
        )}

        {activeMotorcycle && modal?.kind === 'log' && (
          <LogMaintenanceModal
            item={modal.item}
            currentOdo={activeMotorcycle.currentOdo}
            onClose={closeModal}
            onSave={(entry, forceAlign) => garage.logMaintenance(modal.item, entry, forceAlign)}
          />
        )}

        {activeMotorcycle && modal?.kind === 'vehicleInfo' && (
          <VehicleInfoModal
            motorcycle={activeMotorcycle}
            maintenanceTotal={maintenanceTotal}
            fuelTotal={fuelTotal}
            logCount={logs.length}
            onClose={closeModal}
            onSave={garage.updateMotorcycleDetails}
          />
        )}

        {activeMotorcycle && modal?.kind === 'settings' && (
          <ScheduleSettingsModal
            items={maintenanceItems}
            onClose={closeModal}
            onEdit={item => setModal({ kind: 'editItem', item })}
            onDelete={handleDeleteItem}
            onAdd={garage.addMaintenanceItem}
          />
        )}

        {activeMotorcycle && modal?.kind === 'editItem' && (
          <EditItemModal item={modal.item} items={maintenanceItems} onClose={closeModal} onSave={garage.updateMaintenanceItem} />
        )}

        {activeMotorcycle && modal?.kind === 'fuel' && (
          <FuelModal
            currentOdo={activeMotorcycle.currentOdo}
            lastPricePerLiter={lastFuel?.pricePerLiter}
            onClose={closeModal}
            onSave={garage.addFuelLog}
          />
        )}

        {activeMotorcycle && modal?.kind === 'checklist' && (
          <PreRideChecklistModal motorcycleId={activeMotorcycle.id} onClose={closeModal} />
        )}
      </div>

      {activeMotorcycle && !loading && (
        <BottomNav active={tab} onChange={changeTab} alerts={{ papers: papersNeedAttention }} />
      )}

      {activeMotorcycle && (
        <ServiceHistoryPrint motorcycle={activeMotorcycle} items={maintenanceItems} logs={logs} />
      )}
    </>
  );
}
