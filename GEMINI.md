# Brief for Gemini (Antigravity): frontend owner

This is a futuristic shopping site with AI budget carts and ML-driven trending/personalisation. Work is split between two agents:

| Area | Owner | Folder |
|---|---|---|
| Frontend (UI, pages, components, animation, client state) | **Gemini** | `frontend/` |
| Backend (API, ML, AI, data, database) | Claude Code | `backend/` |

**Rules**
- Do not edit anything in `backend/`. If you need an endpoint or field that doesn't exist, add it to the "Requests for backend" list at the bottom of this file and mock it on the frontend until it lands.
- The API contract is in [docs/API.md](docs/API.md). Treat it as the source of truth.
- The backend runs on `http://localhost:4000` (`cd backend && npm install && npm run dev`). Read the base URL from an env var (e.g. `VITE_API_URL`) and never hardcode it.
- Send `x-user-id` on every request and send the tracking events listed in the contract. The ML features only work if the UI reports views, clicks, wishlist, add-to-cart and purchases.

## Suggested stack
React + TypeScript + Vite + Tailwind. Use Framer Motion or GSAP for motion and TanStack Query for API data. Change this if you have a strong reason, and note it here.

## Design direction: study `../inspo_assets/`
- `15a415126533a3c4ed5ab6ef833a8adc.webp` ("Aurixit" luxury-audio hero). Elements to borrow:
  - A single saturated brand hue (deep magenta → plum) used as a full-bleed gradient, inside one large rounded "device" frame (~40px radius) on a pale tinted page.
  - Huge, very low-opacity ghost display type behind the hero subject ("FEEL SOUND") for depth.
  - Light, thin, oversized headline ("LUXURY / SOUND") with a staggered second line.
  - A glassmorphic pill nav with the active item in a frosted capsule. White pill CTAs with a thin outer ring.
  - Small translucent list cards on the right ("Suggested Sounds"). This maps directly to **Trending / For you** rails.
  - A media card with a play button bottom-left and a feature card bottom-right ("Vision Engine"). These map to the **AI Budget Cart** entry point and **Your vibe** panel.
- The three `.mp4` files:
  - `070b3d05f464e5bf9541a25d0e67c7ef.mp4` (**GLITCH — Future Fashion**): Rounded device-frame hero with staggered entrance (pill nav → giant ghost display word → bold headline), floating 3D hotspot callout tags with leader lines anchored to the hero subject, an interactive bottom-right mini product carousel (`< >`), and magnetic pill CTAs.
  - `c277f7cd06a0e41f609635d1a6a159c2.mp4` (**NEXA — Humanoid Robot**): Frosted-glass blur-to-sharp reveal, 3D mouse-pointer parallax tilt & interactive cursor tracking across the hero subject and stacked translucent HUD cards on the right, glowing play CTA, and a bottom spec/metric progress bar (`01 / 04`) with an "Explore in 3D" indicator.
  - `0362510623c56128f6f27009e9ecdbc2.mp4` (**Nuvé — AI Skincare**): Floating AI scanning reticle boxes over the hero subject with live metric callouts (`95%`, `30+`, `7-day`), followed by a scroll-linked split-screen narrative with an animated vertical guide line and floating tag chips over a word-by-word opacity reveal.
  - **Motion & interaction ideas adopted**:
    1. **3D mouse-pointer perspective & depth**: Hero device frame, ghost typography, central 3D/visual orb/subject, floating hotspot callouts, and HUD cards respond to pointer `(x, y)` with smooth spring-damped `rotateX`/`rotateY` and multi-layer parallax + a subtle 3D cursor spotlight/reticle.
    2. **Blur-to-crisp & staggered typographic reveal**: Frosted glass intro clearing into focus while ghost display type and headlines stagger in.
    3. **Floating hotspot callouts & AI scan reticles**: Live product/budget callout tags and scanning reticles over the hero centerpiece, plus an interactive mini product switcher.
    4. **Line-by-line AI assembly**: Budget cart lines animate in sequentially with a live budget meter and word/tag reveals.

## Pages and the API features they use
1. **Home**: hero, Trending rail (`/api/trending`, "Rising" badge), For-you rail (`/api/recommendations`, show `reason`), category entry points.
2. **Catalogue / search**: `/api/products` with filters and sort.
3. **Product page**: send a `view` event on open; show the "You may also like" rail (`/similar`).
4. **AI Budget Cart** (the signature feature): a budget input plus free-text "what do you need?" with optional urgency chips/sliders.
   - Show `understoodNeeds` back as editable chips.
   - Animate the cart assembling line by line.
   - Show a budget meter (total vs. budget).
   - Offer per-line "swap" from `alternatives`.
   - Show unfulfilled items with reasons and the `shortfallForUrgent` call-out.
   - Show `suggestions` as optional add-ons, with "Accept cart" → `PUT /api/cart`.
5. **Cart**: `/api/cart`.
6. **Your vibe** panel: `/api/me/taste`. Visualise what the model learned. Show an onboarding state when `interactions === 0`.

## Requests for backend
_(Gemini: add items here.)_
