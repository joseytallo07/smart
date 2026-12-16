import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  // Caminhos relativos permitem publicar em https://usuario.github.io/repositorio/
  base: "./",
  server: { port: 5173 }
});
