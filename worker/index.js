// レッスンの感想を受け取って D1 に保存し、管理ページに集計を返す小さな API
const SCHEMA = `CREATE TABLE IF NOT EXISTS feedback (
  device TEXT NOT NULL,
  lesson TEXT NOT NULL,
  rating INTEGER NOT NULL,
  note TEXT NOT NULL DEFAULT '',
  updated_at TEXT NOT NULL,
  PRIMARY KEY (device, lesson)
)`;
let ready = false;
async function init(env) {
  if (!ready) { await env.DB.prepare(SCHEMA).run(); ready = true; }
}
const json = (data, status = 200) =>
  new Response(JSON.stringify(data), { status, headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" } });

function sameKey(a, b) {
  if (typeof a !== "string" || typeof b !== "string" || a.length !== b.length) return false;
  let d = 0;
  for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return d === 0;
}

export default {
  async fetch(req, env) {
    const url = new URL(req.url);
    if (!url.pathname.startsWith("/api/")) return env.ASSETS.fetch(req);
    if (!env.DB) return json({ error: "データベースがつながっていません" }, 503);
    await init(env);

    // 感想を送る（同じ端末・同じレッスンは上書き）
    if (url.pathname === "/api/feedback" && req.method === "POST") {
      let b;
      try { b = await req.json(); } catch { return json({ error: "bad json" }, 400); }
      const device = String(b.device || "");
      const lesson = String(b.lesson || "");
      const rating = Number(b.rating);
      const note = String(b.note || "").slice(0, 300);
      if (!/^[a-z0-9]{16,40}$/.test(device) || !/^[A-Za-z0-9-]{1,8}$/.test(lesson) || !Number.isInteger(rating) || rating < 1 || rating > 5)
        return json({ error: "bad request" }, 400);
      await env.DB.prepare(
        `INSERT INTO feedback (device, lesson, rating, note, updated_at) VALUES (?, ?, ?, ?, ?)
         ON CONFLICT (device, lesson) DO UPDATE SET rating = excluded.rating, note = excluded.note, updated_at = excluded.updated_at`
      ).bind(device, lesson, rating, note, new Date().toISOString()).run();
      return json({ ok: true });
    }

    // 集計を見る（管理用の合言葉が必要）
    if (url.pathname === "/api/feedback/summary" && req.method === "GET") {
      if (!env.ADMIN_KEY) return json({ error: "ADMIN_KEY がまだ設定されていません" }, 503);
      if (!sameKey(req.headers.get("x-admin-key") || "", env.ADMIN_KEY)) return json({ error: "合言葉がちがいます" }, 403);
      const { results } = await env.DB.prepare(
        "SELECT lesson, rating, note, updated_at FROM feedback ORDER BY updated_at DESC LIMIT 2000"
      ).all();
      return json({ rows: results });
    }
    return json({ error: "not found" }, 404);
  },
};
