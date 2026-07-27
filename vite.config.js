import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

// Plugin agar URL /booking dan /cek-pesanan tanpa trailing slash langsung mengarah ke halaman HTML publik
function servePublicHtml() {
  return {
    name: 'serve-public-html',
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        if (req.url === '/booking' || req.url.startsWith('/booking?')) {
          req.url = req.url.replace('/booking', '/booking/');
        } else if (req.url === '/cek-pesanan' || req.url.startsWith('/cek-pesanan?')) {
          req.url = req.url.replace('/cek-pesanan', '/cek-pesanan/');
        }
        next();
      });
    },
  };
}

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    servePublicHtml(),
  ],
});
