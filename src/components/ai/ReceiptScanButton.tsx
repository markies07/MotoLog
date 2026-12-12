import { useId, useState } from 'react';
import { RefreshCw, ScanLine } from 'lucide-react';
import { describeAiError, isAiConfigured, ReceiptData, scanReceipt } from '@/lib/ai';
import { fileToAiImage } from '@/lib/image';

/** Lets the AI read a photographed receipt and hands back the fields it found. */
export default function ReceiptScanButton({ onResult }: { onResult: (data: ReceiptData) => void }) {
  const inputId = useId();
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  if (!isAiConfigured) return null;

  const handleFile = async (file: File) => {
    setBusy(true);
    setMessage(null);
    try {
      const data = await scanReceipt(await fileToAiImage(file));
      const found = Object.values(data).filter(v => v !== undefined).length;
      onResult(data);
      setMessage(found > 0 ? 'Filled in from the receipt. Please check before saving.' : 'Could not read any details. Please type them in.');
    } catch (err) {
      setMessage(describeAiError(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div>
      <label htmlFor={inputId}
             className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl border-[1.5px] border-dashed text-xs font-semibold cursor-pointer transition-all"
             style={{ borderColor: 'var(--accent)', color: 'var(--accent)', background: 'var(--accent-light)', opacity: busy ? 0.7 : 1 }}>
        {busy ? <RefreshCw className="w-4 h-4 animate-spin" /> : <ScanLine className="w-4 h-4" />}
        {busy ? 'Reading receipt…' : 'Scan receipt with AI'}
      </label>
      <input id={inputId} type="file" accept="image/*" capture="environment" className="hidden" disabled={busy}
             onChange={e => {
               const file = e.target.files?.[0];
               if (file) handleFile(file);
               e.target.value = '';
             }} />
      {message && <p className="text-xs mt-1.5" style={{ color: 'var(--text-muted)' }}>{message}</p>}
    </div>
  );
}
