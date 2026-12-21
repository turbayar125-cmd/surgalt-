// Supabase Edge Function: push
// Ээлж солилтоос ирсэн хүсэлтээр тухайн хүмүүсийн утас руу Web Push мэдэгдэл илгээнэ.
// Түлхүүрүүдийг Vault-аас уншина (rc_push_keys) — Edge Function-д secret нэмэх шаардлагагүй.
// SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY автоматаар байдаг.
import webpush from "npm:web-push@3.6.7";
import { createClient } from "npm:@supabase/supabase-js@2";

const json = (b: unknown, s = 200) => new Response(JSON.stringify(b), { status: s, headers: { "Content-Type": "application/json" } });

Deno.serve(async (req) => {
  if (req.method !== "POST") return json({ error: "POST only" }, 405);
  const sb = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
  const { data: k, error: ke } = await sb.rpc("rc_push_keys");
  const keys = Array.isArray(k) ? k[0] : k;
  if (ke || !keys?.vapid_private) return json({ error: "keys missing" }, 500);
  if (req.headers.get("x-push-secret") !== keys.push_secret) return json({ error: "unauthorized" }, 401);
  const { to, title, body, url, tag } = await req.json().catch(() => ({}));
  const emails = (Array.isArray(to) ? to : [to]).map((x: string) => String(x || "").toLowerCase().trim()).filter(Boolean);
  if (!emails.length) return json({ sent: 0 });

  webpush.setVapidDetails("mailto:noreply@otpclicenses.mn", keys.vapid_public, keys.vapid_private);
  const { data: subs, error } = await sb.from("rc_push_subs").select("id,endpoint,p256dh,auth").in("email", emails);
  if (error) return json({ error: error.message }, 500);

  const payload = JSON.stringify({ title: title || "Premium", body: body || "", url: url || "/", tag: tag || "premium" });
  let sent = 0; const gone: number[] = [];
  await Promise.all((subs || []).map(async (s) => {
    try {
      await webpush.sendNotification({ endpoint: s.endpoint, keys: { p256dh: s.p256dh, auth: s.auth } }, payload, { TTL: 86400, urgency: "high" });
      sent++;
    } catch (e) {
      const code = (e as { statusCode?: number }).statusCode;
      if (code === 404 || code === 410) gone.push(s.id);   // утас бүртгэлээ цуцалсан
      else console.error("push", code, (e as Error).message);
    }
  }));
  if (gone.length) await sb.from("rc_push_subs").delete().in("id", gone);
  return json({ sent, removed: gone.length, devices: subs?.length || 0 });
});
