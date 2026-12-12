import { useEffect, useRef, useState } from 'react';
import { Bot, Camera, Info, RefreshCw, Send, Trash2, X } from 'lucide-react';
import { ChatImage, ChatTurn, describeAiError, isAiConfigured, streamMechanicReply } from '@/lib/ai';
import { fuelSummary } from '@/lib/fuel';
import { fileToAiImage } from '@/lib/image';
import { getItemStatus } from '@/lib/maintenance';
import { BODY_TYPE_LABELS } from '@/lib/presets';
import { FuelLog, MaintenanceItem, MaintenanceLog, Motorcycle } from '@/types';

const MAX_STORED_TURNS = 40;
const SUGGESTIONS = [
  'Ano ang dapat kong i-maintain ngayon?',
  'May kakaibang tunog kapag umaarangkada, ano kaya ito?',
  'Paano ko malalaman kung kailangan nang palitan ang brake pads?',
  'Paano ko mapapatipid ang gas ng motor ko?',
];

type Message = ChatTurn & { previewUrl?: string; error?: boolean };

const storageKey = (motorcycleId: string) => `motolog_chat_${motorcycleId}`;

function loadHistory(motorcycleId: string): Message[] {
  try {
    return JSON.parse(localStorage.getItem(storageKey(motorcycleId)) ?? '[]');
  } catch {
    return [];
  }
}

function buildContext(motorcycle: Motorcycle, items: MaintenanceItem[], logs: MaintenanceLog[], fuelLogs: FuelLog[]) {
  const schedule = items.map(item => {
    const { remainingKm, level } = getItemStatus(item, motorcycle.currentOdo);
    const state = level === 'overdue' ? `OVERDUE by ${Math.abs(remainingKm)} km` : `due in ${remainingKm} km`;
    return `- ${item.name}: every ${item.intervalKm} km, last done at ${item.lastDoneOdo} km, next at ${item.nextScheduledOdo} km (${state})`;
  }).join('\n') || '- (no schedule set up yet)';
  const recent = logs.slice(0, 8).map(l => `- ${l.dateDone}: ${l.itemName} at ${l.odoDone} km, ₱${l.cost}${l.notes ? ` (${l.notes})` : ''}`).join('\n') || '- (none)';
  const fuel = fuelSummary(fuelLogs);

  return `You are "AI Mekaniko", a friendly, practical motorcycle mechanic inside the MotoLog app, helping a rider in the Philippines.
Reply in the language the rider uses (Tagalog, English or Taglish). Keep answers short and concrete: likely causes first, then what to check, then what to do.
Use Philippine context: local shops ("casa", talyer), common local brands, prices in pesos.

SAFETY: For brakes, steering, tires, fuel leaks, electrical burning smells, or anything affecting control of the bike, tell the rider to stop riding and have a mechanic check it. Never claim certainty from a photo; say what you can and cannot see. You are not a substitute for an in-person inspection.

The rider's motorcycle:
- ${motorcycle.year} ${motorcycle.make} ${motorcycle.model} ("${motorcycle.name}")${motorcycle.bodyType ? `, type: ${BODY_TYPE_LABELS[motorcycle.bodyType]}` : ''}
- Odometer: ${motorcycle.currentOdo} km
- Average fuel economy: ${fuel.averageKmPerLiter ? `${fuel.averageKmPerLiter.toFixed(1)} km/L` : 'unknown'}

Maintenance schedule:
${schedule}

Recent service history:
${recent}

When relevant, refer to this schedule and history (e.g. "due ka na sa oil change"). If the rider asks about something the app can track, suggest logging it in MotoLog.`;
}

function renderText(text: string) {
  // Minimal formatting: **bold** only, everything else stays plain text
  return text.split(/(\*\*[^*]+\*\*)/g).map((part, i) =>
    part.startsWith('**') && part.endsWith('**') ? <strong key={i}>{part.slice(2, -2)}</strong> : part,
  );
}

export default function AiTab({ motorcycle, items, logs, fuelLogs }: {
  motorcycle: Motorcycle;
  items: MaintenanceItem[];
  logs: MaintenanceLog[];
  fuelLogs: FuelLog[];
}) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [image, setImage] = useState<(ChatImage & { dataUrl: string }) | null>(null);
  const [busy, setBusy] = useState(false);
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const stored = loadHistory(motorcycle.id);
    Promise.resolve().then(() => setMessages(stored));
  }, [motorcycle.id]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [messages]);

  const persist = (next: Message[]) => {
    const storable = next.filter(m => !m.error).slice(-MAX_STORED_TURNS).map(({ role, text }) => ({ role, text }));
    localStorage.setItem(storageKey(motorcycle.id), JSON.stringify(storable));
  };

  const send = async (text: string) => {
    const trimmed = text.trim();
    if ((!trimmed && !image) || busy) return;
    const userMessage: Message = { role: 'user', text: trimmed, image: image ?? undefined, previewUrl: image?.dataUrl };
    const history = messages.filter(m => !m.error);
    const withUser = [...messages, userMessage];
    setMessages([...withUser, { role: 'model', text: '' }]);
    setInput('');
    setImage(null);
    setBusy(true);

    try {
      const reply = await streamMechanicReply(
        buildContext(motorcycle, items, logs, fuelLogs),
        history,
        userMessage,
        partial => setMessages([...withUser, { role: 'model', text: partial }]),
      );
      const final = [...withUser, { role: 'model' as const, text: reply }];
      setMessages(final);
      persist(final);
    } catch (err) {
      setMessages([...withUser, { role: 'model', text: describeAiError(err), error: true }]);
    } finally {
      setBusy(false);
    }
  };

  const clearChat = () => {
    localStorage.removeItem(storageKey(motorcycle.id));
    setMessages([]);
  };

  if (!isAiConfigured) {
    return (
      <div className="card p-10 text-center text-sm animate-in" style={{ color: 'var(--text-muted)' }}>
        Available ang AI Mekaniko kapag naka-connect ang app sa Firebase.
      </div>
    );
  }

  return (
    <div className="space-y-4 animate-in">
      <div className="flex justify-between items-center">
        <h2 className="text-sm font-bold flex items-center gap-2" style={{ color: 'var(--text-primary)' }}>
          <Bot className="w-4 h-4" style={{ color: 'var(--accent)' }} /> AI Mekaniko
          <span className="text-xs font-medium" style={{ color: 'var(--text-muted)' }}>· {motorcycle.make} {motorcycle.model}</span>
        </h2>
        {messages.length > 0 && (
          <button onClick={clearChat} className="flex items-center gap-1 text-xs font-semibold px-2.5 py-1.5 rounded-lg hover-surface cursor-pointer"
                  style={{ color: 'var(--text-muted)' }}>
            <Trash2 className="w-3.5 h-3.5" /> Clear
          </button>
        )}
      </div>

      <div className="p-3 rounded-xl flex gap-2.5 text-xs border"
           style={{ background: 'var(--warning-bg)', borderColor: 'var(--warning)', color: 'var(--text-secondary)' }}>
        <Info className="w-4 h-4 shrink-0" style={{ color: 'var(--warning)' }} />
        <p>
          Gabay lang ang sagot ng AI at puwedeng magkamali. Para sa preno, gulong, manibela, o tagas ng gasolina,
          huwag nang ibiyahe at ipatingin agad sa mekaniko. Huwag mag-send ng personal na impormasyon.
        </p>
      </div>

      <div className="card p-4 space-y-3 min-h-[320px]">
        {messages.length === 0 ? (
          <div className="py-6 text-center space-y-4">
            <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
              Magtanong tungkol sa motor mo, o mag-send ng litrato ng sira.
            </p>
            <div className="flex flex-wrap justify-center gap-2">
              {SUGGESTIONS.map(s => (
                <button key={s} onClick={() => send(s)}
                        className="text-xs px-3 py-2 rounded-full border cursor-pointer hover-surface text-left"
                        style={{ borderColor: 'var(--border)', color: 'var(--text-secondary)' }}>
                  {s}
                </button>
              ))}
            </div>
          </div>
        ) : (
          messages.map((m, i) => (
            <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
              <div className="max-w-[85%] rounded-2xl px-4 py-2.5 text-sm whitespace-pre-wrap break-words"
                   style={m.role === 'user'
                     ? { background: 'var(--accent)', color: 'var(--surface)' }
                     : { background: m.error ? 'var(--danger-bg)' : 'var(--surface-secondary)', color: m.error ? 'var(--danger)' : 'var(--text-primary)' }}>
                {m.previewUrl && (
                  /* eslint-disable-next-line @next/next/no-img-element */
                  <img src={m.previewUrl} alt="Sent photo" className="rounded-lg mb-2 max-h-48 object-cover" />
                )}
                {m.role === 'model' && !m.text && busy
                  ? <span className="flex items-center gap-2" style={{ color: 'var(--text-muted)' }}><RefreshCw className="w-3.5 h-3.5 animate-spin" /> Nag-iisip…</span>
                  : renderText(m.text)}
              </div>
            </div>
          ))
        )}
        <div ref={endRef} />
      </div>

      <form className="card p-2 flex items-end gap-2" onSubmit={e => { e.preventDefault(); send(input); }}>
        <label className="p-2.5 rounded-xl cursor-pointer hover-surface shrink-0" title="Attach a photo" style={{ color: 'var(--text-secondary)' }}>
          <Camera className="w-5 h-5" />
          <input type="file" accept="image/*" className="hidden" onChange={async e => {
            const file = e.target.files?.[0];
            e.target.value = '';
            if (file) setImage(await fileToAiImage(file));
          }} />
        </label>
        <div className="flex-1 min-w-0">
          {image && (
            <div className="relative inline-block mb-2">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={image.dataUrl} alt="Photo to send" className="h-16 rounded-lg object-cover" />
              <button type="button" onClick={() => setImage(null)} aria-label="Remove photo"
                      className="absolute -top-2 -right-2 p-0.5 rounded-full cursor-pointer"
                      style={{ background: 'var(--text-primary)', color: 'var(--surface)' }}>
                <X className="w-3 h-3" />
              </button>
            </div>
          )}
          <textarea rows={1} value={input} onChange={e => setInput(e.target.value)}
                    onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send(input); } }}
                    placeholder="Itanong ang tungkol sa motor mo…"
                    className="w-full resize-none bg-transparent text-sm px-2 py-2.5 focus:outline-none"
                    style={{ color: 'var(--text-primary)', maxHeight: 120 }} />
        </div>
        <button type="submit" disabled={busy || (!input.trim() && !image)}
                className="btn-primary p-2.5 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed shrink-0" aria-label="Send">
          <Send className="w-4 h-4" />
        </button>
      </form>
    </div>
  );
}
