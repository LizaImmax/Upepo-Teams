import { defineCloudflareConfig } from "@opennextjs/cloudflare";

// Defaults: no incremental cache store. Pages that use `revalidate` (home, about,
// sitemap) are rebuilt on demand. Add an R2 or KV cache here if traffic grows.
export default defineCloudflareConfig();
