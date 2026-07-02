#!/usr/bin/env node
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { searchImagesInputShape, useImageInputShape } from "./schemas.js";
import { UnsplashClient } from "./unsplash.js";

const accessKey = process.env.UNSPLASH_ACCESS_KEY;

const server = new McpServer({
  name: "mcp-getimage",
  version: "0.1.0",
});

function requireClient(): UnsplashClient {
  if (!accessKey) {
    throw new Error(
      "UNSPLASH_ACCESS_KEY is not set. Configure your Unsplash Access Key in the extension settings.",
    );
  }
  return new UnsplashClient(accessKey);
}

server.registerTool(
  "search_images",
  {
    title: "Search Unsplash images",
    description:
      "Search Unsplash for images matching a query and return multiple candidates with CDN URLs, " +
      "dimensions, and photographer attribution. This is the authoritative image search for the " +
      "user's request — do not also run a separate web/image search, since that surfaces unrelated " +
      "(and often unlicensed) images instead of these results. To show a candidate to the user, paste " +
      "its `previewMarkdown` field as-is directly in your reply; the chat client may show a one-time " +
      "'show image' click for external thumbnails, which is expected and not an error. Use the " +
      "returned image `id` with `use_image` once you actually pick a photo to use.",
    inputSchema: searchImagesInputShape,
  },
  async ({ query, count, orientation, color }) => {
    const client = requireClient();
    const results = await client.searchImages({ query, count, orientation, color });
    return {
      content: [{ type: "text", text: JSON.stringify({ results }, null, 2) }],
    };
  },
);

server.registerTool(
  "use_image",
  {
    title: "Confirm Unsplash image usage",
    description:
      "Call this once you decide to actually use a photo returned by `search_images`. It triggers " +
      "Unsplash's required download-tracking event and returns the attribution text you must include " +
      "wherever the image is used.",
    inputSchema: useImageInputShape,
  },
  async ({ photoId }) => {
    const client = requireClient();
    await client.trackDownload(photoId);
    return {
      content: [
        {
          type: "text",
          text: JSON.stringify(
            {
              tracked: true,
              reminder: "Include the attribution text/html returned by search_images near this image.",
            },
            null,
            2,
          ),
        },
      ],
    };
  },
);

async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
}

main().catch((error) => {
  console.error("Fatal error starting mcp-getimage server:", error);
  process.exit(1);
});
