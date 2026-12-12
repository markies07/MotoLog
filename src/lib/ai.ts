import type { Content, GenerativeModel, Part } from 'firebase/ai';
import { hasFirebaseConfig } from './firebase';

const MODEL = process.env.NEXT_PUBLIC_GEMINI_MODEL || 'gemini-3.8-flash';
const RECAPTCHA_SITE_KEY = process.env.NEXT_PUBLIC_RECAPTCHA_SITE_KEY;

export const isAiConfigured = hasFirebaseConfig;

export type ChatImage = { mimeType: string; base64: string };
export type ChatTurn = { role: 'user' | 'model'; text: string; image?: ChatImage };

let appCheckStarted = false;

async function getModel(systemInstruction?: string, json = false): Promise<GenerativeModel> {
  const { app } = await import('./firebase');
  const firebaseApp = app as import('firebase/app').FirebaseApp;

  // Firebase AI Logic requires App Check, which proves requests come from this app and not a script reusing the key
  if (RECAPTCHA_SITE_KEY && !appCheckStarted) {
    // localhost is deliberately not an allowed reCAPTCHA domain, so local development uses a debug token.
    // The SDK logs it to the browser console once; register it under App Check > Apps > Manage debug tokens.
    if (['localhost', '127.0.0.1'].includes(window.location.hostname)) {
      (self as { FIREBASE_APPCHECK_DEBUG_TOKEN?: boolean }).FIREBASE_APPCHECK_DEBUG_TOKEN = true;
    }
    const { initializeAppCheck, ReCaptchaEnterpriseProvider } = await import('firebase/app-check');
    initializeAppCheck(firebaseApp, {
      provider: new ReCaptchaEnterpriseProvider(RECAPTCHA_SITE_KEY),
      isTokenAutoRefreshEnabled: true,
    });
    appCheckStarted = true;
  }

  const { getAI, getGenerativeModel, GoogleAIBackend } = await import('firebase/ai');
  const ai = getAI(firebaseApp, { backend: new GoogleAIBackend() });
  return getGenerativeModel(ai, {
    model: MODEL,
    systemInstruction,
    generationConfig: json ? { responseMimeType: 'application/json' } : undefined,
  });
}

function toParts(turn: Pick<ChatTurn, 'text' | 'image'>): Part[] {
  const parts: Part[] = [];
  if (turn.image) parts.push({ inlineData: { mimeType: turn.image.mimeType, data: turn.image.base64 } });
  parts.push({ text: turn.text || 'Ano ang nakikita mo sa larawang ito?' });
  return parts;
}

/** Streams the mechanic's reply; `onText` receives the full text so far. */
export async function streamMechanicReply(
  systemInstruction: string,
  history: ChatTurn[],
  message: Pick<ChatTurn, 'text' | 'image'>,
  onText: (text: string) => void,
) {
  const model = await getModel(systemInstruction);
  const chat = model.startChat({
    // Earlier photos are not resent, only their text, to keep requests small
    history: history.map<Content>(turn => ({ role: turn.role, parts: [{ text: turn.text || '(photo)' }] })),
  });
  const result = await chat.sendMessageStream(toParts(message));
  let text = '';
  for await (const chunk of result.stream) {
    text += chunk.text();
    onText(text);
  }
  return text;
}

export type ReceiptData = {
  date?: string;
  total?: number;
  liters?: number;
  pricePerLiter?: number;
  description?: string;
};

/** Reads a shop or gas station receipt into structured fields. Missing fields are left out. */
export async function scanReceipt(image: ChatImage): Promise<ReceiptData> {
  const model = await getModel(
    'You read Philippine motorcycle shop and gas station receipts. Reply with JSON only, using these keys: '
    + '"date" (YYYY-MM-DD), "total" (number, pesos), "liters" (number, fuel receipts only), '
    + '"pricePerLiter" (number, fuel receipts only), "description" (short summary of parts or services, max 120 characters). '
    + 'Omit any key you cannot read with confidence.',
    true,
  );
  const result = await model.generateContent(toParts({ text: 'Read this receipt.', image }));
  const parsed = JSON.parse(result.response.text()) as Record<string, unknown>;
  const num = (v: unknown) => (typeof v === 'number' && isFinite(v) && v > 0 ? v : undefined);
  return {
    date: typeof parsed.date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(parsed.date) ? parsed.date : undefined,
    total: num(parsed.total),
    liters: num(parsed.liters),
    pricePerLiter: num(parsed.pricePerLiter),
    description: typeof parsed.description === 'string' ? parsed.description.slice(0, 120) : undefined,
  };
}

export function describeAiError(err: unknown) {
  const message = err instanceof Error ? err.message : String(err);
  if (/app.?check|attestation|recaptcha/i.test(message)) {
    return 'Kailangan munang i-setup ang Firebase App Check para gumana ang AI. (App Check setup needed.)';
  }
  if (/not enabled|has not been used|SERVICE_DISABLED|api-not-enabled|ACCESS_DENIED|permission denied on the service/i.test(message)) {
    return 'Hindi pa naka-enable ang Firebase AI Logic sa Firebase project. (Enable AI Logic in the Firebase Console.)';
  }
  if (/quota|429|exhausted|rate/i.test(message)) {
    return 'Naabot na ang libreng limit ng AI ngayon. Subukan ulit mamaya. (Free AI limit reached, try again later.)';
  }
  if (/network|failed to fetch|offline/i.test(message)) {
    return 'Walang internet connection. Kailangan ng internet para sa AI. (You are offline.)';
  }
  return 'Hindi makasagot ang AI ngayon. Subukan ulit. (The AI could not answer, please retry.)';
}
