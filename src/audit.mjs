/**
 * gtm-audit — Zero-dependency 11-point Outer-World Discoverability Auditor
 */

const PRIVATE_HOST_RE = /^(localhost|127\.|10\.|192\.168\.|169\.254\.|0\.0\.0\.0|\[::1\]|172\.(1[6-9]|2\d|3[01])\.)/i;

export function validatePublicUrl(rawUrl) {
  let u;
  try {
    u = new URL(rawUrl);
  } catch {
    throw new Error(`Invalid URL: ${rawUrl}`);
  }
  if (u.protocol !== "https:" && u.protocol !== "http:") {
    throw new Error(`Unsupported protocol: ${u.protocol}`);
  }
  if (PRIVATE_HOST_RE.test(u.hostname)) {
    throw new Error(`Blocked private/loopback host: ${u.hostname}`);
  }
  return u;
}

export function auditHtml(html) {
  const src = String(html || "");
  const checks = {
    title: /<title>[\s\S]+?<\/title>/i.test(src),
    meta_desc: /name=["']description["']/i.test(src),
    og_title: /property=["']og:title["']/i.test(src),
    og_image: /property=["']og:image["']/i.test(src),
    twitter_card: /name=["']twitter:card["']/i.test(src),
    canonical: /rel=["']canonical["']/i.test(src),
    json_ld: /application\/ld\+json/i.test(src),
    rss_link: /application\/(rss|atom)\+xml/i.test(src),
  };
  return checks;
}

export async function auditUrl(rawUrl, fetchImpl = fetch) {
  const u = validatePublicUrl(rawUrl);
  const base = u.href.endsWith("/") ? u.href : `${u.href}/`;
  const res = await fetchImpl(u.href, { headers: { "User-Agent": "gtm-audit/0.1.0" } });
  if (!res.ok) throw new Error(`HTTP ${res.status} fetching ${u.href}`);
  const html = await res.text();
  const checks = auditHtml(html);

  for (const path of ["robots.txt", "sitemap.xml", "llms.txt"]) {
    try {
      const r = await fetchImpl(new URL(path, base).href, { method: "HEAD" });
      checks[path] = r.status === 200;
    } catch {
      checks[path] = false;
    }
  }

  const score = Object.values(checks).filter(Boolean).length;
  const missing = Object.entries(checks).filter(([, ok]) => !ok).map(([k]) => k);
  return { url: u.href, score, max: 11, checks, missing };
}
