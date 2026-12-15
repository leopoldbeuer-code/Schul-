// NextClassmate: schickt eine E-Mail, wenn in einer Klasse ein Beitrag gemeldet wird.
// Wird von einem Database Webhook (Tabelle class_reports, Ereignis INSERT) aufgerufen.
// Nötige Secrets (Edge Functions → Secrets): RESEND_API_KEY, MELDE_EMAIL, WEBHOOK_SECRET
const esc = (s: unknown) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]!));

Deno.serve(async (req) => {
  const key = Deno.env.get('RESEND_API_KEY');
  const to = Deno.env.get('MELDE_EMAIL');
  if (!key || !to) return new Response('Secrets fehlen', { status: 500 });
  // Nur der Database Webhook darf die Funktion aufrufen (sonst könnte jeder Spam-Mails auslösen).
  // Secret WEBHOOK_SECRET setzen und beim Webhook als HTTP-Header "x-webhook-secret" mitschicken.
  const secret = Deno.env.get('WEBHOOK_SECRET');
  if (!secret || req.headers.get('x-webhook-secret') !== secret) return new Response('nicht erlaubt', { status: 401 });
  let payload: any;
  try { payload = await req.json(); } catch { return new Response('kein JSON', { status: 400 }); }
  if (payload?.table !== 'class_reports' || payload?.type !== 'INSERT') return new Response('ignoriert', { status: 200 });
  const r = payload.record ?? {};
  const html = `
    <h2>⚑ Neue Meldung in NextClassmate</h2>
    <p><b>Grund:</b> ${esc(r.reason)}</p>
    ${r.note ? `<p><b>Notiz:</b> ${esc(r.note)}</p>` : ''}
    <p><b>Gemeldeter Beitrag von:</b> ${esc(r.post_author)}</p>
    <blockquote style="border-left:4px solid #7c3aed;padding:8px 12px;background:#f5f3ff">${esc(r.post_text)}</blockquote>
    <p><b>Gemeldet von:</b> ${esc(r.reporter_name)} · ${esc(r.created_at)}</p>
    <p style="color:#666">Nach 3 Meldungen wird ein Beitrag automatisch ausgeblendet. Alle Meldungen: Supabase → Table Editor → class_reports.<br>
    Beitrag sofort ausblenden: SQL Editor → <code>update class_posts set hidden = true where id = '${esc(r.post_id)}';</code></p>`;
  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ from: 'NextClassmate <onboarding@resend.dev>', to: [to], subject: `⚑ Meldung: ${r.reason ?? 'Beitrag'}`, html }),
  });
  return new Response(await res.text(), { status: res.ok ? 200 : 502 });
});
