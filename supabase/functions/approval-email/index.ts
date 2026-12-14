import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...corsHeaders, "Content-Type": "application/json" } });

Deno.serve(async (request) => {
  if (request.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (request.method !== "POST") return json({ error: "Method not allowed" }, 405);

  const supabaseUrl = Deno.env.get("SUPABASE_URL");
  const anonKey = Deno.env.get("SUPABASE_ANON_KEY");
  const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  const resendKey = Deno.env.get("RESEND_API_KEY");
  const fromEmail = Deno.env.get("RESEND_FROM_EMAIL");
  if (!supabaseUrl || !anonKey || !serviceKey || !resendKey || !fromEmail) {
    return json({ error: "Missing Supabase or Resend function secrets" }, 500);
  }
  const authorization = request.headers.get("Authorization");
  if (!authorization) return json({ error: "Authentication required" }, 401);

  try {
    const userClient = createClient(supabaseUrl, anonKey, { global: { headers: { Authorization: authorization } } });
    const { data: { user }, error: authError } = await userClient.auth.getUser();
    if (authError || !user) return json({ error: "Invalid authentication" }, 401);
    const { task_id, action } = await request.json();
    if (typeof task_id !== "string" || !["submitted", "returned"].includes(action)) {
      return json({ error: "Invalid task_id or action" }, 400);
    }

    const admin = createClient(supabaseUrl, serviceKey);
    const [{ data: task, error: taskError }, { data: requester }] = await Promise.all([
      admin.from("tasks").select("id,title,description,status,attachments,assignee_id,manager_feedback,event:events(name,event_date,event_manager_id,manager:profiles!events_event_manager_id_fkey(email,full_name)),assignee:profiles!tasks_assignee_id_fkey(email,full_name)").eq("id", task_id).single(),
      admin.from("profiles").select("role,full_name").eq("id", user.id).single(),
    ]);
    if (taskError || !task) return json({ error: "Task not found" }, 404);
    const isAssignee = task.assignee_id === user.id;
    const isManager = requester?.role === "manager";
    if ((action === "submitted" && (!isAssignee || task.status !== "ממתין לאישור מנהל")) ||
        (action === "returned" && (!isManager || task.status !== "הוחזר לתיקון"))) {
      return json({ error: "Not authorized for this notification" }, 403);
    }

    const recipient = action === "submitted" ? task.event?.manager?.email : task.assignee?.email;
    if (!recipient) return json({ error: "Recipient email is missing" }, 422);
    const siteUrl = Deno.env.get("APP_URL") || "";
    const attachments = (task.attachments || []).map((file: { name?: string; url?: string }) =>
      file.url ? `<li><a href="${escapeHtml(file.url)}">${escapeHtml(file.name || "קובץ מצורף")}</a></li>` : "",
    ).join("");
    const subject = action === "submitted" ? `משימה ממתינה לאישור: ${task.title}` : `המשימה הוחזרה לתיקון: ${task.title}`;
    const actionText = action === "submitted"
      ? `${escapeHtml(task.assignee?.full_name || "עובד/ת")} שלח/ה משימה לאישור.`
      : `המשימה הוחזרה לתיקון על ידי ${escapeHtml(requester?.full_name || "המנהל/ת")}.`;
    const feedback = task.manager_feedback ? `<p><strong>הערת המנהל/ת:</strong> ${escapeHtml(task.manager_feedback)}</p>` : "";
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${resendKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from: fromEmail,
        to: [recipient],
        subject,
        html: `<div dir="rtl" style="font-family:Arial,sans-serif"><h2>${escapeHtml(task.title)}</h2><p>${actionText}</p><p><strong>אירוע:</strong> ${escapeHtml(task.event?.name || "")}</p><p>${escapeHtml(task.description || "")}</p>${feedback}${attachments ? `<p>קבצים מצורפים:</p><ul>${attachments}</ul>` : ""}<p><a href="${escapeHtml(siteUrl)}">פתיחת מערכת ניהול האירועים</a></p></div>`,
      }),
    });
    if (!response.ok) return json({ error: "Email provider rejected the request", details: await response.text() }, 502);
    return json({ sent: true });
  } catch (error) {
    console.error("Approval email failed", error);
    return json({ error: "Could not send approval email" }, 500);
  }
});

function escapeHtml(value: string) {
  return value.replace(/[&<>"']/g, (character) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
  })[character]!);
}
