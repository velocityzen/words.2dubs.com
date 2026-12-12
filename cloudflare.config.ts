import { defineConfig } from "cf/config";

// An assets-only Worker: `npm run deploy` builds the site with Eleventy,
// then `cf deploy ./_site` uploads the files with these settings.
export default defineConfig({
  worker: {
    name: "words-2dubs-com",
    compatibilityDate: "2026-12-01",
    domains: ["words.2dubs.com"],
    assets: {
      htmlHandling: "auto-trailing-slash",
      notFoundHandling: "404-page",
    },
  },
});
