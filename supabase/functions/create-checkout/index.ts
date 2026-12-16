// Supabase Edge Function: crea un enlace de pago Stripe sin exponer la clave secreta.
// Despliegue: supabase functions deploy create-checkout && supabase secrets set STRIPE_SECRET_KEY=sk_...
import { serve } from 'https://deno.land/std@0.224.0/http/server.ts';

const cors = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': 'authorization, content-type' };

serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors });
  try {
    const { monto, concepto, modo = 'payment', precioMensual } = await req.json();
    const key = Deno.env.get('STRIPE_SECRET_KEY');
    if (!key) throw new Error('Falta STRIPE_SECRET_KEY');

    const p = new URLSearchParams();
    p.set('mode', modo); // 'payment' (anticipo/producto) o 'subscription' (membresía)
    p.set('success_url', 'nailstudio://pago-ok');
    p.set('cancel_url', 'nailstudio://pago-cancelado');
    p.set('line_items[0][quantity]', '1');
    p.set('line_items[0][price_data][currency]', 'eur');
    p.set('line_items[0][price_data][product_data][name]', concepto);
    p.set('line_items[0][price_data][unit_amount]', String(Math.round((precioMensual ?? monto) * 100)));
    if (modo === 'subscription') p.set('line_items[0][price_data][recurring][interval]', 'month');
    p.set('expires_at', String(Math.floor(Date.now() / 1000) + 30 * 60)); // mínimo de Stripe: 30 min

    const r = await fetch('https://api.stripe.com/v1/checkout/sessions', {
      method: 'POST',
      headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/x-www-form-urlencoded' },
      body: p,
    });
    const data = await r.json();
    if (!r.ok) throw new Error(data.error?.message ?? 'Stripe error');
    return new Response(JSON.stringify({ url: data.url, id: data.id }), { headers: { ...cors, 'Content-Type': 'application/json' } });
  } catch (e) {
    return new Response(JSON.stringify({ error: (e as Error).message }), { status: 400, headers: { ...cors, 'Content-Type': 'application/json' } });
  }
});
