import { useState } from 'react';
import { Trash2 } from 'lucide-react';
import { Motorcycle } from '@/types';
import Modal from '../ui/Modal';

export default function DeleteMotorcycleModal({ motorcycle, onClose, onDelete }: {
  motorcycle: Motorcycle;
  onClose: () => void;
  onDelete: () => Promise<void>;
}) {
  const [deleting, setDeleting] = useState(false);
  const [failed, setFailed] = useState(false);
  // Closing halfway would hide whether it worked
  const close = () => { if (!deleting) onClose(); };

  const handleDelete = async () => {
    setDeleting(true);
    setFailed(false);
    try {
      await onDelete();
      onClose();
    } catch (err) {
      console.error('Failed to delete motorcycle:', err);
      setFailed(true);
      setDeleting(false);
    }
  };

  return (
    <Modal title="Delete Motorcycle" icon={Trash2} onClose={close} footer={
      <>
        <button type="button" onClick={close} disabled={deleting} className="btn-secondary flex-1 justify-center py-2.5 cursor-pointer disabled:opacity-50">Cancel</button>
        <button type="button" onClick={handleDelete} disabled={deleting}
                className="btn-primary flex-1 justify-center py-2.5 cursor-pointer disabled:opacity-50" style={{ background: '#dc2626', color: '#fff' }}>
          {deleting ? 'Deleting…' : 'Delete'}
        </button>
      </>
    }>
      <div className="p-3 rounded-xl" style={{ background: 'var(--surface-secondary)' }}>
        <p className="text-sm font-bold" style={{ color: 'var(--text-primary)' }}>{motorcycle.name}</p>
        <p className="text-xs mt-0.5" style={{ color: 'var(--text-muted)' }}>
          {motorcycle.make} {motorcycle.model} · {motorcycle.year} · {motorcycle.currentOdo.toLocaleString()} km
        </p>
      </div>
      <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
        Its maintenance schedule, service history, fuel logs and papers will be deleted too. This cannot be undone.
      </p>
      {failed && (
        <p role="alert" className="text-sm font-semibold" style={{ color: 'var(--danger)' }}>
          Could not delete it. Check your internet connection and try again.
        </p>
      )}
    </Modal>
  );
}
