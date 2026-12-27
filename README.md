# Zombies in Multan — KK ProduKtions

Lightweight, zero-dependency HTML5 Canvas + Web Audio API survival game set in Multan (Ghanta Ghar & Hussain Agahi Bazaar).

## Free Deployment to `kk-produktions.com` (\$0)

### Option 1: GitHub Pages (Free)
1. Push this folder to a GitHub repo (e.g., `KkProduKtions/zombies-in-multan`).
2. Enable **Settings → Pages → Deploy from branch (`main` / root)**.
3. Optional custom domain: add `CNAME` `play.kk-produktions.com` in Cloudflare DNS pointing to `kkproduktions.github.io`.

### Option 2: Cloudflare Pages (Free, recommended since `kk-produktions.com` uses Cloudflare)
1. Connect the repo in **Cloudflare Dashboard → Workers & Pages → Create → Pages**.
2. Framework preset: **None**, Build command: *(empty)*, Output directory: `/`.
3. Add custom domain `play.kk-produktions.com` (auto-HTTPS).

### Squarespace Integration
- Add the **Zombies in Multan** card from `squarespace-snippet.html` to `/software`.
- On **Squarespace Business+**: create `/zombies-in-multan` and paste the responsive `<iframe>` block from `squarespace-snippet.html`.
- On **Squarespace Personal**: link the `/software` **Play Now** button directly to `https://play.kk-produktions.com`.
