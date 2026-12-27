import { auditHtml, validatePublicUrl } from "./audit.mjs";

const MAX_BODY_BYTES = 32 * 1024;
const MAX_URLS = 10;

export async function handleGtmAuditBatchRequest(request) {
  if (request.method !== "POST") {
    return new Response(JSON.stringify({ ok: false, error: "Method not allowed; use POST" }), {
      status: 405,
      headers: { "Content-Type": "application/json" },
    });
  }
  const text = await request.text();
  if (text.length > MAX_BODY_BYTES) {
    return new Response(JSON.stringify({ ok: false, error: "Payload exceeds 32KB limit" }), {
      status: 413,
      headers: { "Content-Type": "application/json" },
    });
  }
  let body;
  try {
    body = JSON.parse(text);
  } catch {
    return new Response(JSON.stringify({ ok: false, error: "Invalid JSON body" }), {
      status: 400,
      headers: { "Content-Type": "application/json" },
    });
  }
  const items = Array.isArray(body?.items) ? body.items : [];
  if (!items.length || items.length > MAX_URLS) {
    return new Response(JSON.stringify({ ok: false, error: `Provide 1..${MAX_URLS} items` }), {
      status: 400,
      headers: { "Content-Type": "application/json" },
    });
  }
  const results = items.map((item) => {
    const url = String(item?.url || "");
    validatePublicUrl(url);
    const checks = auditHtml(item?.html || "");
    const score = Object.values(checks).filter(Boolean).length;
    const missing = Object.entries(checks).filter(([, ok]) => !ok).map(([k]) => k);
    return { url, html_score: score, html_max: 8, checks, missing };
  });
  return new Response(JSON.stringify({ ok: true, count: results.length, results }), {
    status: 200,
    headers: { "Content-Type": "application/json" },
  });
}
