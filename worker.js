/**
 * KaFi Private Channels Worker
 * Required binding: PRIVATE_DATA (Cloudflare KV)
 *
 * KV keys:
 *   playlist:master -> raw M3U text
 *   channel:<channel-id> -> JSON: {"url":"https://.../index.m3u8"}
 *
 * This is an initial scaffold. Add real private playlist/channel data later.
 */
const ALLOWED_ORIGINS = new Set(["https://live.kafi-tv.xyz.ci"]);

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const origin = request.headers.get("origin");
    if (origin && !ALLOWED_ORIGINS.has(origin)) {
      return new Response("Origin not allowed", { status: 403 });
    }
    if (request.method !== "GET" && request.method !== "HEAD") {
      return new Response("Method Not Allowed", { status: 405 });
    }
    if (!env.PRIVATE_DATA) {
      return new Response("PRIVATE_DATA KV binding is not configured", { status: 503 });
    }

    if (url.pathname === "/playlist.m3u") {
      const body = await env.PRIVATE_DATA.get("playlist:master");
      if (body == null) return new Response("Private playlist not configured", { status: 404 });
      return new Response(request.method === "HEAD" ? null : body, {
        headers: {
          "content-type": "audio/x-mpegurl; charset=utf-8",
          "cache-control": "private, no-store",
          "access-control-allow-origin": origin || "https://live.kafi-tv.xyz.ci",
          "vary": "Origin"
        }
      });
    }

    if (url.pathname === "/data.json") {
      const body = await env.PRIVATE_DATA.get("data:master");
      if (body == null) return new Response("Private data not configured", { status: 404 });
      return new Response(request.method === "HEAD" ? null : body, {
        headers: { "content-type": "application/json; charset=utf-8", "cache-control": "private, no-store", "access-control-allow-origin": origin || "https://live.kafi-tv.xyz.ci", "vary": "Origin" }
      });
    }

    const match = url.pathname.match(/^\/live\/([a-zA-Z0-9_-]+)\.m3u8$/);
    if (match) {
      const raw = await env.PRIVATE_DATA.get(`channel:${match[1]}`);
      if (!raw) return new Response("Channel not configured", { status: 404 });
      let item;
      try { item = JSON.parse(raw); } catch { return new Response("Invalid channel record", { status: 500 }); }
      if (!item.url || !/^https:\/\//i.test(item.url)) return new Response("Invalid upstream URL", { status: 500 });
      return fetch(item.url, { headers: { "user-agent": "KaFi-Private-Worker/1.0" } });
    }

    return new Response("KaFi Private Channels Worker", { headers: { "content-type": "text/plain; charset=utf-8" } });
  }
};