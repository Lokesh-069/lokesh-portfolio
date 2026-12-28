import { defineConfig } from "@lovable.dev/vite-tanstack-config";

export default defineConfig({
  vite: {
    base: "/",
    preview: { host: "127.0.0.1" },
  },

  tanstackStart: {
    server: {
      entry: "server",
    },
    prerender: {
      enabled: true,
      crawlLinks: false,
    },
    pages: [
      {
        path: "/",
      },
      { path: "/projects/robopulse" },
      { path: "/projects/safesignal" },
      { path: "/projects/pramaanx" },
      { path: "/projects/chitti" },
      { path: "/research/aisome" },
      { path: "/notes/the-seventh-reading" },
      { path: "/notes/two-errors" },
      { path: "/notes/gesture-timing" },
    ],
  },
});
