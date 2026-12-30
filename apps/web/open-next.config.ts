import { defineCloudflareConfig } from "@opennextjs/cloudflare";
import staticAssetsIncrementalCache from "@opennextjs/cloudflare/overrides/incremental-cache/static-assets-incremental-cache";

// The app has no ISR/revalidation, so serve prerendered pages straight from
// the Worker's static assets instead of re-rendering them on every request
// (that re-render blew the Worker CPU limit on the free plan).
export default defineCloudflareConfig({
  incrementalCache: staticAssetsIncrementalCache,
  // Answer those pages before the Next.js server is loaded: cold starts were the
  // most expensive requests.
  enableCacheInterception: true,
});
