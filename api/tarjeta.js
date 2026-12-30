import { createHash } from 'node:crypto';
import { z } from 'zod';

const REQUIRED = ['SUPABASE_URL', 'SUPABASE_SERVICE_ROLE_KEY', 'IP_SALT'];
for (const k of [...REQUIRED, 'RESEND_API_KEY', 'NOTIFY_EMAIL', 'NOTIFY_FROM', 'NOTIFY_EMAIL_TARJETA', 'NOTIFY_EMAIL_RESERVAS']) {
  if (process.env[k]) process.env[k] = process.env[k].replace(/^﻿/, '').trim();
}
const LIMIT = 5;
const WINDOW_MIN = 15;

// Todos los avisos van también al equipo de reservas.
const RESERVAS_DEFAULT = 'reservas@sanmiguelhotelclub.com,reservashotelsanmiguel1@gmail.com';
const list = (v) => String(v || '').split(',').map(s => s.trim()).filter(Boolean);
const recipients = (base) => [...new Set([...list(base), ...list(process.env.NOTIFY_EMAIL_RESERVAS || RESERVAS_DEFAULT)].map(e => e.toLowerCase()))];

const text = (min, max) => z.string().trim().min(min).max(max);

const Schema = z.object({
  nombre: text(3, 120),
  empresa: text(2, 150),
  email: z.string().trim().toLowerCase().email().max(160),
  telefono: text(7, 25).regex(/^[+\d\s()-]+$/, 'Teléfono inválido'),
  acepta_mensajes: z.literal(true),
  website: z.string().max(0).optional(),
}).strict();

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

async function sb(path, init = {}) {
  return fetch(`${process.env.SUPABASE_URL}/rest/v1/${path}`, {
    ...init,
    headers: {
      apikey: process.env.SUPABASE_SERVICE_ROLE_KEY,
      Authorization: `Bearer ${process.env.SUPABASE_SERVICE_ROLE_KEY}`,
      'Content-Type': 'application/json',
      ...(init.headers || {}),
    },
  });
}

async function notify(d) {
  const { RESEND_API_KEY, NOTIFY_FROM } = process.env;
  const to = recipients(process.env.NOTIFY_EMAIL_TARJETA || process.env.NOTIFY_EMAIL);
  if (!RESEND_API_KEY || !to.length) {
    console.warn('[tarjeta] correo no configurado; solicitud guardada sin aviso');
    return;
  }
  const tel = d.telefono.replace(/[^\d]/g, '').replace(/^0/, '58');
  const rows = [['Nombre', d.nombre], ['Empresa', d.empresa], ['Email', d.email], ['Teléfono', d.telefono]];
  const html = `<h2 style="font-family:Arial">Nueva solicitud de información (tarjeta digital)</h2>
<table style="font-family:Arial;font-size:14px;border-collapse:collapse">${rows.map(([k, v]) =>
    `<tr><td style="padding:6px 12px;color:#666">${esc(k)}</td><td style="padding:6px 12px"><b>${esc(v)}</b></td></tr>`).join('')}</table>
<p style="font-family:Arial;font-size:14px"><a href="https://wa.me/${esc(tel)}">Responder por WhatsApp</a></p>
<p style="font-family:Arial;font-size:13px;color:#666">Gestiónala en el panel: /admin/ → Tarjeta</p>`;
  const r = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${RESEND_API_KEY}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      from: NOTIFY_FROM || 'San Miguel Web <onboarding@resend.dev>',
      to,
      reply_to: d.email,
      subject: `Solicitud de información: ${d.empresa}`,
      html,
    }),
  });
  if (!r.ok) console.error('[tarjeta] fallo envío de correo', r.status);
}

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') return res.status(405).json({ error: 'Método no permitido' });

  const missing = REQUIRED.filter(k => !process.env[k]);
  if (missing.length) {
    console.error('[tarjeta] faltan variables de entorno:', missing.join(', '));
    return res.status(500).json({ error: 'Servicio no disponible. Intenta más tarde.' });
  }

  const ip = String(req.headers['x-forwarded-for'] || req.socket?.remoteAddress || '').split(',')[0].trim();
  const ipHash = createHash('sha256').update(process.env.IP_SALT + ip).digest('hex');

  let body = req.body;
  if (typeof body === 'string') {
    try { body = JSON.parse(body); } catch { body = null; }
  }
  const parsed = Schema.safeParse(body);
  if (!parsed.success) {
    console.warn('[tarjeta] input rechazado:', parsed.error.issues.map(i => i.path.join('.')).join(','));
    return res.status(400).json({ error: 'Revisa los datos del formulario.', campos: parsed.error.issues.map(i => i.path[0]) });
  }
  const { website, ...data } = parsed.data;

  const since = new Date(Date.now() - WINDOW_MIN * 60 * 1000).toISOString();
  const count = await sb(`solicitudes_tarjeta?select=id&ip_hash=eq.${ipHash}&created_at=gte.${encodeURIComponent(since)}`, {
    method: 'HEAD', headers: { Prefer: 'count=exact' },
  });
  const used = Number((count.headers.get('content-range') || '*/0').split('/')[1] || 0);
  if (used >= LIMIT) {
    console.warn('[tarjeta] rate limit alcanzado');
    return res.status(429).json({ error: 'Demasiados envíos. Intenta de nuevo en unos minutos.' });
  }

  const ins = await sb('solicitudes_tarjeta', {
    method: 'POST',
    headers: { Prefer: 'return=minimal' },
    body: JSON.stringify({ ...data, ip_hash: ipHash }),
  });
  if (!ins.ok) {
    console.error('[tarjeta] error al guardar', ins.status);
    return res.status(500).json({ error: 'No pudimos registrar tu solicitud. Intenta más tarde.' });
  }

  try { await notify(data); } catch { console.error('[tarjeta] excepción enviando correo'); }
  return res.status(201).json({ ok: true });
}
