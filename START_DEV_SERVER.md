# Start Development Server

## Cara Start Dev Server:

1. **Stop dev server yang sedang running** (kalau ada)
   - Tekan `Ctrl + C` di terminal

2. **Clear cache dan restart:**
   ```bash
   rm -rf node_modules/.vite dist
   npm run dev
   ```

3. **Buka browser:**
   ```
   http://localhost:5173
   ```

4. **Hard refresh browser:**
   - Mac: `Cmd + Shift + R`
   - Windows/Linux: `Ctrl + Shift + R`
   - Atau buka DevTools > Network tab > centang "Disable cache"

## Troubleshooting:

### Jika Tailwind masih tidak jalan:

1. **Cek apakah CSS ter-load:**
   - Buka DevTools (F12)
   - Tab "Network"
   - Refresh page
   - Lihat apakah file `index-*.css` ter-load (size ~14KB)

2. **Cek apakah ada error di console:**
   - Tab "Console" di DevTools
   - Lihat apakah ada error

3. **Cek version Tailwind:**
   ```bash
   npm list tailwindcss postcss autoprefixer
   ```

4. **Re-install dependencies:**
   ```bash
   rm -rf node_modules package-lock.json
   npm install
   npm run dev
   ```

## Current Setup:

- ✅ Tailwind CSS v4.3.0 installed
- ✅ PostCSS configured
- ✅ Vite configured
- ✅ styles.css imported in main.jsx
- ✅ Build successful (CSS 14.39 kB)
- ✅ Tailwind utilities generated

Jika setelah hard refresh masih tidak jalan, kemungkinan:
1. Browser cache sangat persistent
2. Service worker/PWA caching
3. Proxy/CDN caching (kalau pakai)
