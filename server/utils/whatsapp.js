import NotificationLog from '../models/NotificationLog.js';

export async function notify(orgId, event, message) {
  const { WHATSAPP_TOKEN, WHATSAPP_PHONE_ID, WHATSAPP_TO, WHATSAPP_API_VERSION, WEBHOOK_URL } = process.env;
  const useMeta = WHATSAPP_TOKEN && WHATSAPP_PHONE_ID && WHATSAPP_TO && WHATSAPP_API_VERSION;
  let status = 'Simulated';
  let error;

  try {
    const url = useMeta
      ? `https://graph.facebook.com/${WHATSAPP_API_VERSION}/${WHATSAPP_PHONE_ID}/messages`
      : WEBHOOK_URL;
    if (!url) throw new Error('No WhatsApp or webhook URL configured');

    const body = useMeta
      ? { messaging_product: 'whatsapp', to: WHATSAPP_TO, type: 'text', text: { body: message } }
      : { event, message };
    const headers = { 'Content-Type': 'application/json' };
    if (useMeta) headers.Authorization = `Bearer ${WHATSAPP_TOKEN}`;

    const res = await fetch(url, {
      method: 'POST', headers, body: JSON.stringify(body), signal: AbortSignal.timeout(5000)
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}: ${await res.text()}`);
    if (useMeta) status = 'Sent';
  } catch (err) {
    status = 'Failed';
    error = err.message;
  }

  try {
    await NotificationLog.create({ orgId, event, message, status, error });
  } catch (err) {
    console.error('Notification log failed:', err.message);
  }
}