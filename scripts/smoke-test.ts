/**
 * Integration smoke test — run: npx tsx scripts/smoke-test.ts
 */
const API = process.env.API_URL ?? "http://localhost:4000/api";
const email = `smoke-${Date.now()}@pithii.test`;
const password = "SmokeTest123!";

type Json = Record<string, unknown>;

async function req(
  method: string,
  path: string,
  body?: unknown,
  token?: string,
): Promise<{ ok: boolean; status: number; data: Json }> {
  const res = await fetch(`${API}${path}`, {
    method,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });
  const data = (await res.json().catch(() => ({}))) as Json;
  return { ok: res.ok, status: res.status, data };
}

function assert(name: string, cond: boolean, detail?: string) {
  results.push({ name, pass: cond, detail });
}

const results: Array<{ name: string; pass: boolean; detail?: string }> = [];

async function main() {
  console.log("Pithii smoke test →", API);

  const h = await fetch(`${API}/health`);
  assert("GET /api/health", h.ok);

  // Auth
  const reg = await req("POST", "/auth/register", { email, password, name: "Smoke User" });
  assert("POST /auth/register", reg.ok, JSON.stringify(reg.data));
  let token = (reg.data as { data?: { token?: string } }).data?.token;

  if (!token) {
    const login = await req("POST", "/auth/login", { email, password });
    token = (login.data as { data?: { token?: string } }).data?.token;
    assert("POST /auth/login", login.ok && !!token, JSON.stringify(login.data));
  } else {
    assert("POST /auth/register returns token", !!token);
  }

  const me = await req("GET", "/auth/me", undefined, token);
  assert("GET /auth/me", me.ok);

  // Event
  const ev = await req(
    "POST",
    "/events",
    {
      name: "Smoke Wedding",
      eventType: "WEDDING",
      guestLimit: 50,
      budgetTotal: 10000,
      date: new Date("2026-12-01").toISOString(),
    },
    token,
  );
  const eventId = (ev.data as { data?: { id: string } }).data?.id;
  assert("POST /events", ev.ok && !!eventId, JSON.stringify(ev.data));

  if (!eventId) {
    printResults();
    process.exit(1);
  }

  // Guests CRUD
  const guest = await req("POST", `/events/${eventId}/guests`, { name: "Test Guest", rsvpStatus: "CONFIRMED" }, token);
  const guestId = (guest.data as { data?: { id: string } }).data?.id;
  assert("POST guests", guest.ok && !!guestId);

  const guests = await req("GET", `/events/${eventId}/guests`, undefined, token);
  assert("GET guests", guests.ok);

  if (guestId) {
    const ug = await req("PUT", `/events/${eventId}/guests/${guestId}`, { plusOnes: 1 }, token);
    assert("PUT guest", ug.ok);
    const ci = await req("POST", `/events/${eventId}/guests/${guestId}/checkin`, {}, token);
    assert("POST checkin", ci.ok);
  }

  // Budget CRUD
  const bi = await req("POST", `/events/${eventId}/budget`, { name: "Venue", category: "VENUE", estimated: 1000 }, token);
  const budgetId = (bi.data as { data?: { id: string } }).data?.id;
  assert("POST budget", bi.ok && !!budgetId);
  assert("GET budget", (await req("GET", `/events/${eventId}/budget`, undefined, token)).ok);
  if (budgetId) {
    assert("PUT budget", (await req("PUT", `/events/${eventId}/budget/${budgetId}`, { actual: 900 }, token)).ok);
  }

  // Food menu CRUD
  const fm = await req("POST", `/events/${eventId}/food-menu`, { name: "Rice", category: "DINNER", estimatedCost: 2 }, token);
  const foodId = (fm.data as { data?: { id: string } }).data?.id;
  assert("POST food-menu", fm.ok && !!foodId);
  assert("GET food-menu", (await req("GET", `/events/${eventId}/food-menu`, undefined, token)).ok);

  // Tasks CRUD + reorder
  const task = await req("POST", `/events/${eventId}/tasks`, { title: "Book MC" }, token);
  const taskId = (task.data as { data?: { id: string } }).data?.id;
  assert("POST tasks", task.ok && !!taskId);
  if (taskId) {
    assert("PATCH tasks/reorder", (await req("PATCH", `/events/${eventId}/tasks/reorder`, { order: [taskId] }, token)).ok);
  }

  // Timeline CRUD + activate
  const tl = await req("POST", `/events/${eventId}/timeline`, { title: "Ceremony" }, token);
  const tlId = (tl.data as { data?: { id: string } }).data?.id;
  assert("POST timeline", tl.ok && !!tlId);
  if (tlId) {
    const act = await req("PATCH", `/events/${eventId}/timeline/${tlId}/activate`, {}, token);
    assert("PATCH timeline/activate", act.ok);
    const activated = (act.data as { data?: { isCurrent?: boolean } }).data;
    assert("timeline isCurrent=true", activated?.isCurrent === true);
  }

  // Gifts
  const gift = await req("POST", `/events/${eventId}/gifts`, { senderName: "Aunt", amount: 20 }, token);
  assert("POST gifts", gift.ok);

  // Seating
  assert("GET seating", (await req("GET", `/events/${eventId}/seating`, undefined, token)).ok);
  assert("PUT seating", (await req("PUT", `/events/${eventId}/seating`, { tables: [] }, token)).ok);

  // Ceremonies
  assert("GET ceremonies", (await req("GET", `/events/${eventId}/ceremonies`, undefined, token)).ok);

  // Live streams
  const ls = await req("POST", `/events/${eventId}/live-streams`, { title: "Main" }, token);
  const streamId = (ls.data as { data?: { id: string } }).data?.id;
  assert("POST live-streams", ls.ok && !!streamId);
  if (streamId) {
    assert("PUT live-streams", (await req("PUT", `/events/${eventId}/live-streams/${streamId}`, { status: "LIVE" }, token)).ok);
  }

  // Invite config
  assert(
    "PUT invite-config",
    (await req("PUT", `/events/${eventId}/invite-config`, { groomName: "A", brideName: "B" }, token)).ok,
  );

  // Stats & links
  assert("GET stats", (await req("GET", `/events/${eventId}/stats`, undefined, token)).ok);
  assert("GET invite-link", (await req("GET", `/events/${eventId}/invite-link`, undefined, token)).ok);

  // Public endpoints
  assert("GET public/invite", (await req("GET", `/public/invite/${eventId}`, undefined, undefined)).ok);
  assert("GET public/timeline", (await req("GET", `/public/timeline/${eventId}`, undefined, undefined)).ok);
  assert("GET public/live", (await req("GET", `/public/live/${eventId}`, undefined, undefined)).ok);

  // Calendar
  assert("GET calendar/lunar", (await req("GET", "/calendar/lunar?date=2026-06-21", undefined, undefined)).ok);

  // Vendors (public)
  assert("GET vendors", (await req("GET", "/vendors", undefined, undefined)).ok);

  // Reciprocity
  assert("GET reciprocity", (await req("GET", "/reciprocity", undefined, token)).ok);

  // AI ceremony plan list
  assert("GET ai-ceremony", (await req("GET", `/events/${eventId}/ai-ceremony`, undefined, token)).ok);

  // Guest stats
  assert("GET guests/stats", (await req("GET", `/events/${eventId}/guests/stats`, undefined, token)).ok);

  // Timeline update
  if (tlId) {
    assert("PUT timeline", (await req("PUT", `/events/${eventId}/timeline/${tlId}`, { title: "Updated" }, token)).ok);
  }

  // Photo approve (create unapproved then approve)
  const photo = await req("POST", `/events/${eventId}/photos`, {
    storageUrl: "https://example.com/photo.jpg",
    approved: false,
  }, token);
  const photoId = (photo.data as { data?: { id: string } }).data?.id;
  if (photoId) {
    assert("PATCH photo/approve", (await req("PATCH", `/events/${eventId}/photos/${photoId}/approve`, { approved: true }, token)).ok);
  }

  // Gift delete
  const giftDel = await req("POST", `/events/${eventId}/gifts`, { senderName: "Del Test", amount: 5 }, token);
  const giftId = (giftDel.data as { data?: { id: string } }).data?.id;
  if (giftId) {
    assert("DELETE gift", (await req("DELETE", `/events/${eventId}/gifts/${giftId}`, undefined, token)).ok);
  }

  // Live stream delete
  if (streamId) {
    assert("DELETE live-stream", (await req("DELETE", `/events/${eventId}/live-streams/${streamId}`, undefined, token)).ok);
  }

  // AI status + offline tools
  assert("GET ai/status", (await req("GET", "/ai/status", undefined, token)).ok);
  const aiBudget = await req("POST", "/ai/budget-predict", { guestCount: 100, province: "Phnom Penh", eventType: "WEDDING" }, token);
  assert("POST ai/budget-predict", aiBudget.ok);

  // Cleanup guest
  if (guestId) {
    assert("DELETE guest", (await req("DELETE", `/events/${eventId}/guests/${guestId}`, undefined, token)).ok);
  }

  printResults();
  const failed = results.filter((r) => !r.pass).length;
  process.exit(failed > 0 ? 1 : 0);
}

function printResults() {
  console.log("\n--- Results ---");
  for (const r of results) {
    console.log(`${r.pass ? "✓" : "✗"} ${r.name}${r.detail && !r.pass ? ` — ${r.detail}` : ""}`);
  }
  const passed = results.filter((r) => r.pass).length;
  console.log(`\n${passed}/${results.length} passed`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
