---
name: web-perf-a11y-seo-audit
description: >-
  Audits static website performance, asset sizing, WCAG 2.1 AA accessibility,
  keyboard/modal focus behavior, SEO metadata, and content data consistency.
  Use when optimizing load speed, checking color contrast, fixing ARIA/focus
  issues, updating Open Graph/JSON-LD/sitemap tags, or verifying that reel and
  note counts match data arrays.
---

# Web Performance, Accessibility & SEO Audit Skill

Use this workflow whenever adding new Reels, Short Notes, PYQs, or modifying layout/styles in `brodev-site`.

## Checklist

1. **Performance & Media**
   - Verify all MP4s in `videos/` use `H.264 (yuv420p) + AAC` with `+faststart` (`moov` atom before `mdat`). Flag files >25 MB before re-encoding so master quality isn't silently changed.
   - Keep UI avatars/favicons lightweight (`logo-96.webp`, `favicon-32.png`, `apple-touch-icon.png`) rather than serving full 1024px `logo.jpg`.
   - Load `.woff2` fonts ahead of `.otf`/`.ttf` fallbacks across all pages (`styles.css` and `tracker/index.html`).
   - Lazy-load non-active overlay `<video>` elements with `preload="none"` and promote only active + adjacent slides. Add `decoding="async"` and explicit `width`/`height` on images to prevent CLS.

2. **Accessibility (WCAG 2.1 AA)**
   - Ensure text contrast meets `>= 4.5:1` for normal text (check badges/pills like `pill-ai`, `pill-qc`, `check-btn.done`, `queue-hint`, and dark-mode muted text).
   - Provide a skip-to-content link, never nest `<button>` inside `role="button"`, and keep `aria-pressed` / `aria-expanded` / `aria-current` synced with UI state.
   - Trap keyboard focus inside open modals/dialogs (`#reels-overlay`, `#note-lightbox`, `tracker` modal), handle `Escape`, mark background content `inert` while open, and restore focus on close.
   - Ensure video scrub bars (`role="slider"`) have `tabindex="0"` and handle `ArrowLeft` / `ArrowRight` / `Home` / `End`.

3. **SEO & Discoverability**
   - Maintain canonical URL, meta description, Open Graph, Twitter Card, `site.webmanifest`, and JSON-LD structured data on `index.html`.
   - Keep `robots.txt` and `sitemap.xml` updated, and mark internal creator pages (`tracker/`, `voices/`, `styles/`, `style-lab/`) with `noindex, nofollow`.

4. **Data Consistency & Verification**
   - Match initial HTML stat placeholders (`#nav-reels-count`, `#stat-reels`, `#sidebar-index-tag`, `#ro-counter`) with `REELS.length` and `SUBJECTS` descriptions with actual reel/note counts.
   - Verify `REVISED` progress intersects valid `PYQS` IDs.
   - Run `python3 .agents/skills/web-security-audit/scripts/scan_site.py` and verify zero console/CSP errors across desktop and mobile viewports in headless Chrome.
