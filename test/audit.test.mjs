import test from "node:test";
import assert from "node:assert/strict";
import { auditHtml, auditUrl, validatePublicUrl } from "../src/audit.mjs";
import { handleGtmAuditBatchRequest } from "../src/worker_handler.mjs";

test("auditHtml scores 8/8 on complete HTML head", () => {
  const html = `<!doctype html><html><head>
    <title>Demo</title>
    <meta name="description" content="desc" />
    <link rel="canonical" href="https://example.com/" />
    <meta property="og:title" content="Demo" />
    <meta property="og:image" content="https://example.com/og.svg" />
    <meta name="twitter:card" content="summary_large_image" />
    <link rel="alternate" type="application/rss+xml" href="/rss.xml" />
    <script type="application/ld+json">{"@type":"SoftwareApplication"}</script>
  </head></html>`;
  const checks = auditHtml(html);
  assert.equal(Object.values(checks).filter(Boolean).length, 8);
});

test("auditHtml scores 1/8 on minimal HTML head", () => {
  const checks = auditHtml("<html><head><title>Bare</title></head></html>");
  assert.equal(Object.values(checks).filter(Boolean).length, 1);
  assert.equal(checks.title, true);
  assert.equal(checks.og_image, false);
});

test("validatePublicUrl blocks loopback and private IPs", () => {
  assert.throws(() => validatePublicUrl("http://127.0.0.1:8080/"), /Blocked/);
  assert.throws(() => validatePublicUrl("http://localhost/"), /Blocked/);
  assert.throws(() => validatePublicUrl("http://169.254.169.254/latest"), /Blocked/);
  assert.equal(validatePublicUrl("https://themoonlightlabs.github.io/oas-guard/").hostname, "themoonlightlabs.github.io");
});

test("auditUrl scores 11/11 with mocked 200 OK extras", async () => {
  const mockFetch = async (url) => {
    if (url.endsWith("robots.txt") || url.endsWith("sitemap.xml") || url.endsWith("llms.txt")) {
      return { ok: true, status: 200 };
    }
    return {
      ok: true,
      status: 200,
      text: async () => `<title>X</title><meta name="description" content="d"><meta property="og:title" content="X"><meta property="og:image" content="i"><meta name="twitter:card" content="summary_large_image"><link rel="canonical" href="https://example.com/"><link rel="alternate" type="application/rss+xml" href="/rss.xml"><script type="application/ld+json">{}</script>`,
    };
  };
  const res = await auditUrl("https://example.com/", mockFetch);
  assert.equal(res.score, 11);
  assert.deepEqual(res.missing, []);
});

test("handleGtmAuditBatchRequest audits batch HTML payloads and rejects invalid methods", async () => {
  const bad = await handleGtmAuditBatchRequest(new Request("https://example.com/batch", { method: "GET" }));
  assert.equal(bad.status, 405);

  const req = new Request("https://example.com/batch", {
    method: "POST",
    body: JSON.stringify({
      items: [{ url: "https://themoonlightlabs.github.io/oas-guard/", html: "<title>oas-guard</title><meta name='description' content='x'>" }],
    }),
  });
  const res = await handleGtmAuditBatchRequest(req);
  assert.equal(res.status, 200);
  const data = await res.json();
  assert.equal(data.ok, true);
  assert.equal(data.results[0].html_score, 2);
});
