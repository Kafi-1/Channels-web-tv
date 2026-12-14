# KaFi Private Channels

Private master-playlist Worker scaffold for KaFi.

## Routes
- `/playlist.m3u` — single master playlist
- `/data.json` — channel metadata
- `/live/{channel-id}.m3u8` — channel entry point

## Cloudflare setup
1. Create a separate Workers KV namespace for private data.
2. Bind it as `PRIVATE_DATA`.
3. Replace the placeholder KV namespace ID in `wrangler.toml`.
4. Add the master playlist under `playlist:master`.
5. Add JSON metadata under `data:master`.
6. Add channel records under `channel:<channel-id>` with JSON value `{"url":"https://example.com/index.m3u8"}`.

The repository currently contains placeholders only. Do not put real private source URLs or credentials in this public repository. Store private values in Cloudflare KV/secrets.

## Important
This initial Worker returns the upstream HLS response directly. Nested playlist rewriting, segment proxying, and production authentication are not implemented yet. The Origin allowlist is browser CORS protection, not authentication.
