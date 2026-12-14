import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

Deno.serve(async (request) => {
  if (request.method !== "POST") return Response.json({ error: "Method not allowed" }, { status: 405 });
  const secret = Deno.env.get("DEADLINE_CRON_SECRET");
  if (!secret || request.headers.get("x-cron-secret") !== secret) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }
  const url = Deno.env.get("SUPABASE_URL");
  const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  const resendKey = Deno.env.get("RESEND_API_KEY");
  const fromEmail = Deno.env.get("RESEND_FROM_EMAIL");
  if (!url || !serviceKey || !resendKey || !fromEmail) {
    return Response.json({ error: "Missing function secrets" }, { status: 500 });
  }

  const admin = createClient(url, serviceKey);
  const today = new Date();
  const todayDate = today.toISOString().slice(0, 10);
  const in48Hours = new Date(today.getTime() + 48 * 60 * 60 * 1000).toISOString().slice(0, 10);
  const [{ data: tasks, error }, { data: profiles, error: profileError }] = await Promise.all([
    admin.from("tasks").select("id,title,status,due_date,assignee_id,event_id,event:events(name,event_manager_id)").neq("status", "הושלם ואושר").lte("due_date", in48Hours),
    admin.from("profiles").select("id,full_name,email"),
  ]);
  if (error || profileError) {
    console.error("Deadline task query failed", error || profileError);
    return Response.json({ error: "Could not load due tasks" }, { status: 500 });
  }

  let sent = 0;
  for (const task of tasks || []) {
    const type = task.due_date < todayDate ? "overdue" : "48_hours";
    const { data: inserted, error: logError } = await admin.from("deadline_notifications")
      .insert({ task_id: task.id, due_date: task.due_date, notification_type: type })
      .select("id").maybeSingle();
    if (logError?.code === "23505") continue;
    if (logError) {
      console.error("Could not record deadline notification", logError);
      continue;
    }
    if (!inserted) continue;

    const assignee = profiles?.find((profile) => profile.id === task.assignee_id);
    const manager = profiles?.find((profile) => profile.id === task.event?.event_manager_id);
    const recipients = [...new Set([assignee?.email, manager?.email].filter(Boolean))] as string[];
    if (!recipients.length) continue;
    const overdue = type === "overdue";
    const subject = overdue ? `משימה באיחור: ${task.title}` : `תזכורת: נותרו 48 שעות למשימה`;
    const html = `<div dir="rtl" style="font-family:Arial,sans-serif"><h2>${escapeHtml(task.title)}</h2><p>${overdue ? "המשימה עברה את תאריך היעד." : "נותרו 48 שעות או פחות עד תאריך היעד."}</p><p><strong>אירוע:</strong> ${escapeHtml(task.event?.name || "")}</p><p><strong>תאריך יעד:</strong> ${task.due_date}</p><p><a href="${escapeHtml(Deno.env.get("APP_URL") || "")}">פתיחת מערכת ניהול האירועים</a></p></div>`;
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${resendKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({ from: fromEmail, to: recipients, subject, html }),
    });
    if (!response.ok) console.error("Deadline email failed", await response.text());
    else sent += 1;
  }
  return Response.json({ sent });
});

function escapeHtml(value: string) {
  return value.replace(/[&<>"']/g, (character) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
  })[character]!);
}
