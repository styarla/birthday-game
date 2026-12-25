import { defineConfig, loadEnv } from "vite";
import gift from "./api/gift.js";
function mount(server) {
  server.middlewares.use("/api/gift", gift);
}
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "");
  for (const name of ["GAME_PASSWORD", "SESSION_SECRET"])
    process.env[name] ??= env[name];
  return {
    server: {
      fs: {
        deny: [
          ".env",
          ".env.*",
          "*.{crt,pem}",
          "**/.git/**",
          "**/api/**",
          "**/vite.config.js",
        ],
      },
    },
    plugins: [
      {
        name: "local-gift",
        configureServer: mount,
        configurePreviewServer: mount,
      },
    ],
  };
});
