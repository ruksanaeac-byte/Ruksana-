# Rukhsana Akhter: Fashion Design Portfolio

Static website (HTML, CSS, JavaScript). No build step and no dependencies.
Open `index.html` to preview it, or upload the whole folder to any static host.

## Before you publish (2 minutes)

1. **Set your domain.** Replace `https://YOUR-DOMAIN.com` in `index.html`, `robots.txt` and `sitemap.xml`:
   `grep -rl "YOUR-DOMAIN.com" . | xargs sed -i 's#https://YOUR-DOMAIN.com#https://your-real-domain.com#g'`
   This makes link previews (WhatsApp, Facebook, LinkedIn) and search results work.
2. **Add contact details** in `js/config.js`. The Contact section only appears for the fields you fill in.
3. **Test** on a phone and a laptop, and run Lighthouse in Chrome DevTools.

## Hosting

- **Netlify / Cloudflare Pages / Vercel:** drag and drop the folder. `_headers` adds security and cache headers.
- **cPanel / Apache:** upload to `public_html`. `.htaccess` adds compression, caching and security headers.
- **GitHub Pages:** push the folder; Pages serves it as is (`_headers` and `.htaccess` are ignored there).

## Structure

- `index.html`: page content (about text, section pages, SEO tags, structured data)
- `css/style.css`: design, responsive layout, 3D effects, print styles
- `js/script.js`: 3D tilt, thread animation, lightbox, contact section
- `js/config.js`: contact details
- `images/w640|w1000|w1600/`: each portfolio page in three WebP sizes (the browser picks the right one)

## Changing a page image

Export the page at 1600x900, then create the three sizes (640, 1000, 1600 px wide) as WebP, keeping the same file name.

## Notes

- Fonts (Poppins, Lora) load from Google Fonts. For a fully self-hosted site, download them and add `@font-face` rules.
- Animations switch off for visitors who use "reduce motion" in their device settings.
