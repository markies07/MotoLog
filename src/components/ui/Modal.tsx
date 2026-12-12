import React from 'react';

export default function Modal({ title, icon: Icon, onClose, children, footer }: {
  title: string;
  icon: React.ElementType;
  onClose: () => void;
  children: React.ReactNode;
  footer: React.ReactNode;
}) {
  return (
    <div className="modal-overlay" onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="card w-full max-w-md overflow-hidden animate-in" style={{ maxHeight: '90vh', overflowY: 'auto' }}>
        <div className="flex justify-between items-center px-6 py-4 border-b" style={{ borderColor: 'var(--border)' }}>
          <h3 className="font-bold text-base flex items-center gap-2" style={{ color: 'var(--text-primary)' }}>
            <Icon className="w-4 h-4" style={{ color: 'var(--accent)' }} />
            {title}
          </h3>
          <button onClick={onClose} className="text-lg leading-none transition-colors cursor-pointer"
                  style={{ color: 'var(--text-muted)' }} aria-label="Close">✕</button>
        </div>
        <div className="px-6 py-5 space-y-4">{children}</div>
        <div className="px-6 py-4 flex gap-3 border-t" style={{ borderColor: 'var(--border)', background: 'var(--surface-secondary)' }}>
          {footer}
        </div>
      </div>
    </div>
  );
}

export function ModalActions({ formId, submitLabel, onCancel }: {
  formId: string;
  submitLabel: string;
  onCancel: () => void;
}) {
  return (
    <>
      <button type="button" onClick={onCancel} className="btn-secondary flex-1 justify-center py-2.5 cursor-pointer">Cancel</button>
      <button form={formId} type="submit" className="btn-primary flex-1 justify-center py-2.5 cursor-pointer">{submitLabel}</button>
    </>
  );
}
