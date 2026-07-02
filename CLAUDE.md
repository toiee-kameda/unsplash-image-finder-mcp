## unsplash-image-finder-mcp

Claude Desktop Extension (`.mcpb`) that exposes Unsplash search as two MCP tools: `search_images`, `use_image`. Local stdio server, not a remote/hosted MCP connector.

### Commands
- `npm run build` — compile TypeScript (`src/` → `dist/`)
- `npm run start` — run the compiled server directly via stdio (for local testing)
- `npm run pack:mcpb` — build, prune dev deps, pack into `unsplash-image-finder-mcp.mcpb`, then `npm install` to restore dev deps. **Required after any `src/` change** — an already-installed Desktop extension only picks up `dist/` via a repacked `.mcpb`, not live edits.
- Release: bump `version` in both `package.json` and `manifest.json` together, commit, then `git tag vX.Y.Z && git push --tags`. `.github/workflows/release.yml` builds the `.mcpb` on tag push and attaches it to a GitHub Release — don't hand-build and upload `.mcpb` releases locally.

### Architecture
- `src/index.ts` — registers the two tools via `@modelcontextprotocol/sdk` `McpServer` over stdio
- `src/schemas.ts` — zod input schemas
- `src/unsplash.ts` — `UnsplashClient` wrapper around `unsplash-js`; builds attribution text/html and a ready-to-paste `previewMarkdown` per candidate
- `manifest.json` — Desktop Extension manifest. `user_config.access_key` is mapped to the `UNSPLASH_ACCESS_KEY` env var at launch — the key comes from Claude Desktop's extension settings UI, **not** a `.env` file

### Gotchas
- MCP `type: "image"` (base64) content blocks only render inside Claude's collapsed tool-call log, not the visible chat reply — don't rely on them for user-facing image previews.
- MCP Apps (`ui://` interactive resources) are currently broken over stdio transport in Claude Desktop (open upstream bug: iframe handshake never completes). An interactive image gallery would require pivoting to a remote HTTP MCP server — not implemented here. **Already attempted and abandoned** (2026-07-02) for this reason; don't re-attempt an in-chat interactive gallery without first confirming Anthropic has fixed the stdio handshake bug.
- Markdown image links to external CDNs (e.g. Unsplash) are gated behind a one-click "画像を表示" privacy prompt in Claude clients. This is expected client-side behavior and cannot be bypassed from the server; the tool's `previewMarkdown` field exists to make embedding correct, not to remove the click.
