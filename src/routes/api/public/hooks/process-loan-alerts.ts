import { createFileRoute } from "@tanstack/react-router";

/**
 * Daily cron endpoint — invokes the compute_transfer_alerts() DB function
 * which inserts T-30/T-14/T-7 expiry alerts and obligation-triggered alerts
 * (idempotent: existing alerts are not re-created).
 *
 * Scheduled via pg_cron — see migration / cron job.
 */
export const Route = createFileRoute("/api/public/hooks/process-loan-alerts")({
  server: {
    handlers: {
      POST: async () => {
        try {
          const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
          const { data, error } = await supabaseAdmin.rpc("compute_transfer_alerts");
          if (error) throw error;
          return Response.json({ ok: true, alerts_created: data, ran_at: new Date().toISOString() });
        } catch (e) {
          console.error("[process-loan-alerts] failed", e);
          return Response.json({ ok: false, error: String(e) }, { status: 500 });
        }
      },
      GET: async () => Response.json({ ok: true, hint: "POST to run the alert job" }),
    },
  },
});
