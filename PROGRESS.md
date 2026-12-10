# TraceLess — progress snapshot

_Last updated: 2026-11-25_

## Where it is

- **Live beta:** https://traceless.orrddy.store (HTTPS, valid certificate, Cloudflare edge).
- **Production host:** Altare `tracelessvps` app (Always Free plan) running one Docker
  container: nginx + PHP-FPM + `queue:work` + `schedule:work` under supervisor.
- **Image:** `ghcr.io/orrddy/traceless:latest` (also tagged with each commit SHA), built by
  GitHub Actions on every push to `main`; migrations run automatically in the entrypoint.
- **Database:** Neon Postgres (direct endpoint, not the pooler).
- **Mail:** Resend with verified domain `orrddy.store`; sender
  `TracelessBot <do-not-reply@orrddy.store>`. A live send returned HTTP 200.
  The old DirectAdmin SMTP relay is kept as a documented fallback.
- **Old host:** weeny.cloud `weeny-traceless` service is **stopped**; Altare is the only
  production instance.

## Current snapshot — 25 November 2026

- **Latest code:** `fc5f282` (CI green, GHCR image built). Production should be
  redeployed to pick up the login-event migration, admin console, report-link
  fix and loader-navigation change.
- **Scan experience:** snapshot (23 curated profile sites), two-hour deep scans
  (~3,890 account probes worst case), random `TR-XXXXXXXXXX` references,
  server-timed countdown that survives logout/other devices, photoreal NASA
  globe, branded scan-start and completion emails.
- **Beta UI:** Vercel-style light/dark app, grouped mobile navigation,
  original monochrome dot-globe page loader on landing/app/auth, landing device
  panel and licensed ripple/crawler effects.
- **Admin:** users with scan totals, last sign-in IP/device and history, active
  sessions, monitoring pause/resume, disable/enable and pending-verification
  controls; overview with account states and recent sign-ins.
- **Ops:** Resend mail (verified domain), four-provider IP intelligence, external
  uptime workflow, two scan workers plus a dedicated default-mail worker,
  48h IP cache, audit log and 24h signed report links.

## Latest work — 24–25 November 2026

- Mail recovered (the `RESEND_API_KEY` config name was wrong) and every OTP,
  scan-start and scan-complete email is now branded with the icon and Nevera
  wordmark; Laravel’s default button/URL footer was removed.
- Scan console: instant load, server-timed two-hour countdown, early-result hold
  with a calm high-traffic message, completion email delayed to the reveal,
  queue position, two-hour backend/worker limits, queue split so mail never waits
  behind a crawl.
- Photoreal Earth: NASA day/cloud/normal/specular textures, full-globe framing,
  axial tilt, no stylised orbit rings or hit markers.
- Random public scan references (`TR-…`) for URLs, UI and emails; numeric links
  still resolve.
- Original monochrome dot-globe loader (three orbit rings, white wordmark,
  1.1s brand delay, no replay across navigations) on landing/app/auth.
- Admin user intelligence and account states; login events record IP/device from
  this deploy onward; pending verification is enforced by the active middleware.
- Report download fixed for canonical HTTPS hosts and 24h lifetimes.

## What was completed today (2026-11-23)

### Deployment & CI
- Moved the CI workflow to the repository root (GitHub ignores nested workflows) and made it
  green: tests Job + `docker/build-push-action` to GHCR on every `main` push.
- Fixed the chain of CI-only failures: Pint drift, composer booting the production safety
  guard with no `.env`, `APP_ENV` leaking into PHPUnit (CSRF 419s), uppercase GHCR name, and
  the Dockerfile path for buildx.
- Production moved from weeny to Altare; domain CAA fixed (ssl.com) and custom domain issued.
- Stopped weeny; verified Altare stays up.

### Brand & interface
- Vercel-style design language applied app-wide (not just the dashboard): light `#FAFAFA`
  default, working dark toggle that restores the original operations palette.
- Dashboard rebuilt: metric row, findings table, scan activity, credential exposures,
  removal pipeline, risk distribution, alert strip, empty states, mobile layouts.
- Landing page rebuilt: hero with typed headline and cursor, italic-loop subtitle, product
  film with interactive water-ripple shader, marquee guarantee strip, horizontal "what we
  check" slider (including a v2.0 image/face deep-scan card), rotating Nevera wordmark,
  free-beta pricing + v2.0 roadmap, live IP intelligence card with 48h countdown.
- Two small DOM crawlers walk the word strip, tear letters apart and move on; hover steers
  them, click feeds a word; all disabled under reduced motion.
- Effects are original implementations (no third-party code copied); the unlicensed
  inspiration repos are credited in the JS header comment.

### IP intelligence
- New engine: `app/Services/IpIntelligence/*`, four providers (ipapi.is, proxycheck.io,
  AbuseIPDB, IP2Location.io) queried concurrently, weighted scoring (0–100 + A–F grade),
  honest nulls/provider status, 48h persistent cache (shorter on partial coverage).
- Single-flight per IP (DB lock + token); 20 visitors = one analysis.
- Public `GET /api/ip-intelligence`: `ready` / `warming` / `422` invalid IP / `503` no
  providers configured. Stale zero-coverage cache rows self-heal once keys exist.
- Operator tools: `ip:forget {ip?} {--all} {--dry-run}`, daily `ip:prune` schedule.
- IP tool page rebuilt around the engine: big risk card, source coverage, geo, network,
  anonymity flags, abuse reputation, reasons, cache countdown.

### Beta & operations
- `BetaAccess` gate: while `TRACELESS_BETA=true`, every active account gets deep scans and
  recurring monitoring; v2.0 flips it off to restore plan checks. No billing path exists.
- Deep-scan wall-clock budget raised to 7200s (two hours); the queue worker timeout is 7800s and the database retry window 8100s so a long crawl is never re-delivered.
- Notifications queue (`ShouldQueue`); mail failures are recorded to `/admin/email` and
  surface as form errors instead of 500s.
- Retention: `traceless:prune` also prunes `outbound_emails`; IP cache prune daily.
- Admin: overview, users, activity log, scan inspector, failed jobs, email delivery,
  heartbeats, `ops:alert` watchdog.

## Verification status

- **226 PHP tests / 987 assertions** pass; Pint clean on 186 files.
- **14 Python tests** pass (scanner).
- All 15 migrations apply cleanly.
- `https://traceless.orrddy.store` returns 200 on `/up`; HTTPS certificate, Caddy proxy and
  Trusted Proxies are configured; report downloads use canonical HTTPS signed URLs.
- CI is green on `main` and the `Uptime` workflow has been running green from GitHub’s
  infrastructure. Production still needs the latest image redeployed for the newest
  admin/login-history/report/loader changes.

## Blocking the 10 December beta

1. **Redeploy `fc5f282`** so the login-history/admin/report/loader changes and the
   `user_login_events` migration are live; re-check report download and admin pages.
2. **Pilot QA** — real deep scan end-to-end, two-device countdown, email/branding,
   admin user details and monitoring/account controls.
3. **Resilience** — prove the uptime alert email, Neon restore drill, nightly `/data`
   copy; confirm mail failover plan.
4. **Legal + support** — business name, country, support address, subprocessor list and
   privacy/terms copy.
5. **Secrets** — rotate Resend key, Altare SFTP/API token and four IP-provider keys;
   decide repo visibility (currently public).
6. **Launch surface** — beta waitlist/feedback capture, support inbox, announcement copy.
7. **Freeze** features 1 Dec, full QA 1–5 Dec, **go/no-go 8 Dec**, launch **10 Dec**.

## Launch plan to 10 December

| Window | Focus |
|---|---|
| 25–27 Nov | Deploy latest; pilot deep scan; verify admin, reports and emails; rotate secrets |
| 28–30 Nov | Backups/restore drill; uptime alert test; legal copy; DMARC/BIMI; waitlist + support inbox |
| 1–5 Dec | Feature freeze; QA every page light/dark at 1440/768/390; scan timing/source tuning; rate-limit and abuse pass |
| 6–8 Dec | Final fixes, clean-account smoke test, monitoring checks, go/no-go 8 Dec |
| 9–10 Dec | Announcement/waitlist send, final smoke test, launch |

## Operations cheatsheet

```bash
# image build (automatic on push to main)
git push origin main   # GitHub Actions -> ghcr.io/orrddy/traceless:latest

# in the Altare console: App -> Image -> latest -> Redeploy

# container entrypoint runs: migrations, config/view cache, storage link, then supervisor
# web + queue + scheduler

php artisan ops:alert                 # watchdog (queue heartbeat, failed jobs, mail failures)
php artisan ip:prune                  # drop expired IP-intelligence cache rows (daily 03:40)
php artisan ip:forget <ip> --dry-run  # operator cache reset for one address
php artisan ip:forget --all --dry-run # entire IP cache, then --all to apply
php artisan scans:reap-stale          # every 10 minutes in the scheduler
php artisan queue:work --queue=scans,default
```

Admin (role-gated): `/admin`, `/admin/users`, `/admin/activity`, `/admin/scans/{id}`,
`/admin/failed-jobs`, `/admin/email`.

## Layout of new work

```
traceless-app/
  app/Services/IpIntelligence/        four providers, runner, scorer, repo, metrics, DTOs
  app/Http/Controllers/IpIntelligenceController.php   GET /api/ip-intelligence
  app/Jobs/AnalyzeIpIntelligence.php  single-flight background analysis
  app/Support/BetaAccess.php          free-beta gate (TRACELESS_BETA)
  app/Console/Commands/ForgetIpIntelligence.php
  app/Console/Commands/PruneIpIntelligence.php
  resources/js/landing-fx.js          ripple shader, crawlers, typewriter (original)
  resources/views/landing.blade.php   marketing page
  resources/views/livewire/tools/ip-check.blade.php   enriched tool
  tests/Feature/IpIntelligence*.php, BetaAccessTest, ScanBudgetTest
docs: README.md (status/log), this file, BRAND.md (design reference)
```

## Known limitations / honesty notes

- The beta bypasses plan checks by design; `TRACELESS_BETA=true` must be set in Altare for
  deep scans/monitoring to work for planless accounts.
- The landing IP card and tool depend on the four provider keys; without them the endpoint
  returns 503 by design rather than an all-unavailable cache record.
- Removal is guided/manual; no automated removal engine. The landing page no longer promises
  automated removals.
- Image/face deep scans are explicitly marked planned for v2.0, not shipped.
- The repo is currently public; treat any secret found in chat/history as exposed and rotate.
- Login-event history starts from the 25 Nov deploy; older sign-ins are not reconstructed.
- Scan public references are random, but database ids remain visible in internal operator tools.
- Page loader and the Earth textures are intentionally heavy-ish brand moments; the Earth assets only load on the scan console.

### Licensed third-party effects (added end of 2026-11-23)

- **Mouse Effects** (github.com/cortiz2894/mouse-effects) — commercial licence purchased;
  water-ripple shaders and three-target fluid simulation ported to vanilla WebGL2
  (`resources/js/vendor/water-ripple.js`) and applied as a full-bleed product-film background.
- **Web Crawlers** (github.com/cyohei9907/web-crawlers) — commercial licence purchased;
  the page-overlay spider adapted into a factory so two small crawlers run on the landing page
  (`resources/js/vendor/web-crawler-spider.js`). They walk real page words and glitch them.
- The film is now edge-to-edge (100vw) and upright; the previous custom ripple and custom
  crawler implementations were removed.
- Landing IP experience gained a client-side "👀 We see you" card: device, browser, device
  spec, screen/locale and battery (only when the browser exposes it). Nothing is sent to
  the server; no fingerprint is stored.
- IP cache retains the "Cached for 48h · fresh scan in …" countdown on both the landing card
  and the network tool page.
### Late 2026-11-23 — browser fingerprint panel

- Landing "👀 We see you" panel expanded to a full client-side readout: browser /
  engine / vendor, OS, device type/model, battery (level, charging, charge time),
  CPU, device memory, GPU vendor+renderer+capabilities, display, network estimates,
  UA/language/timezone, storage (LocalStorage/IndexedDB/quota), media capabilities,
  canvas+device fingerprint and local device id.
- Built on the MIT `@marufme/device-key` package plus direct Web APIs; nothing sent
  to the server, nothing persisted. Safari/iOS/Firefox gaps are labelled "Not
  exposed" with a per-browser privacy explanation; iPadOS is detected from the
  desktop-class Safari UA and every iOS browser reports the WebKit engine.
- Container image build fixed: `.dockerignore` no longer excludes
  `resources/js/vendor`, and `composer install` retries three times because GitHub
  dist endpoints intermittently answer 504 to CI traffic.
### 2026-11-24 — scan console, deep-scan email, uptime

- **Scan console**: `/scans/{id}` now loads instantly with a Three.js rotating Earth
  (NASA Blue Marble, public domain), atmosphere, orbital rings, moving scan band and
  pulsing hit points, plus a sci-fi HUD. Countdown is an **absolute server timestamp**
  derived from the queue time and the 2-hour deep-scan window, so signing out, signing
  in on another browser or opening a second phone shows the same remaining time.
  `/scans/{id}/status` exposes the same state as JSON; the page polls it and reloads
  when the scan reaches a terminal state.
- **Deep scan started email**: queued to the account email when a deep scan is created.
  It states the scan can take up to 2 hours, links to the live progress page and notes
  that progress continues while signed out. Uses the Nevera wordmark header.
- **Uptime monitor**: `.github/workflows/uptime.yml` probes `/up` from GitHub every five
  minutes and emails via Resend on failure. Requires repo secrets `RESEND_API_KEY` and
  `ALERT_EMAIL`; optional variable `PROD_URL`.
- Deep scans are now allowed to crawl for the full two hours (worker timeout 7800s, job timeout 7600s, queue retry window 8100s, stale reaper untouched because the scan row is refreshed between identifiers). They complete as soon as the crawl finishes; the
  2-hour figure is an upper-bound estimate, and the UI jumps to the results when done.
### 2026-11-24 — live dashboard, full-window deep scans, mobile navigation

- Dashboard now shows a **clickable live scan card** with a server-timed countdown,
  blinking status dot and a four-light (green/purple/red/brown) activity strip.
  The scan pill in the header also links to the console and counts down.
- A deep crawl that finishes early no longer collapses the progress screen: the
  UI keeps the full two-hour countdown with a calm “high traffic — sit back and
  relax, we will email you” state and hides the results. Both the result reveal
  and the completion notification happen at the same absolute server time.
- The queue now runs **two workers**; `/scans/{id}/status` exposes the queue
  position and whether the UI should still present the scan as active, so eleven
  simultaneous scans run two at a time with the rest showing queued.
- Mobile navigation is now grouped (Workspace/Tools/Account/Admin) with icons and
  an internal scroll area; the avatar in the top bar links to account settings.
- Browser titles are professional page names (Dashboard, Exposure report, Scan
  progress, Account settings, …) instead of ids and `//` separators.
### 2026-11-24 — realistic globe, scan-page spider, dashboard clarity

- Earth upgraded from a flat texture to a physically-lit blue marble with land
  relief, ocean specular, a separately rotating cloud shell and atmosphere glow
  (NASA Blue Marble, public domain). The graticule overlay was removed.
- One licensed Web Crawler now walks the scan console only; the landing page
  keeps its two raiders.
- Dashboard live card no longer overrides the theme background (it was a white
  box in dark mode), its “click to watch” copy and button were removed, and the
  card remains clickable with a server-timed countdown.
- “Run a scan” now opens Digital footprint so the identity and scan type are
  explicit; beta accounts default to the two-hour deep scan on the scan form.
### 2026-11-24 — random scan references, branded completion mail, page loader

- Scans now carry a **random public reference** (`TR-XXXXXXXXXX`) generated on
  create and used for URLs (`/scans/{public_id}`) and all user-facing labels;
  old numeric links keep working as a fallback. Database ids stay internal.
- The "Your TraceLess scan is complete" email now uses a fully branded template
  with the app icon, Nevera wordmark, reference, findings count, privacy score
  and a results button — Laravel's default button/URL footer is gone.
- Added a global branded **page loader** for the app and auth pages: an original
  monochrome dot-globe with three 3D orbit rings, a pulse core and Nevera
  wordmark. Reduced-motion, no-JS and timeout fallbacks are included; a custom
  export can still override it at `public/brand/page-loader.gif` (or
  .svg/.webp/.png).
### 2026-11-24 — loader on the landing page, white brand, orbit delay

- The monochrome dot-globe loader now also covers the marketing/landing layout.
- Loader backdrop is a deep navy gradient in both themes; the TraceLess Nevera
  wordmark, progress sweep and globe are white so the brand reads clearly.
- The loader keeps a deliberate ~1.1s minimum on screen (250ms with reduced
  motion) before fading, so the 3D orbit is actually visible on fast loads;
  movement uses linear GPU transforms with will-change for smoothness.
- Removed the landing-page crawler instruction strip; the licensed crawlers
  still run, they just no longer carry explanatory copy.
### 2026-11-25 — photoreal Earth and IP tool polish

- Earth on the scan console now uses the real NASA day/cloud/normal/specular maps
  (three.js planet textures, NASA public domain): natural land and cloud detail,
  ocean specular, a thin atmosphere rim, frontal sun lighting and a visible
  23.4° axis rotation. Camera pulled back and FOV narrowed so the whole globe is
  in frame; the sci-fi orbit rings and hit markers were removed for a Google-Earth
  look, leaving only a faint scan band.
- Fixed the global loader trapping mobile scrolling after the IP tool’s “Run
  check”: Livewire/XHR form submissions no longer trigger the navigation loader,
  and any interaction-shown loader auto-hides after 6s instead of leaving
  `overflow:hidden` on the page.
- IP check form controls now use a stable desktop grid with fixed-width buttons,
  and stack cleanly on mobile.
### 2026-11-25 — admin user intelligence, account states, report links

- Admin users table now shows **scan totals**, last sign-in **IP + device**, and
  monitoring state with pause/resume. Expanding a user shows scan activity
  (latest reference/status), recent sign-in locations plus active sessions,
  monitoring cadence/provider and account controls.
- New `user_login_events` table records IP, user agent and a readable device
  label at every successful OTP sign-in. Current devices are also read from the
  sessions table. (History starts from this deploy; earlier sign-ins were not
  retained.)
- Account states: **disabled** (suspended_at) and **pending verification**
  (email_verified_at null) with verify/enable actions. Pending accounts are
  signed out and blocked on their next request. The admin overview now shows
  pending/disabled counts, active monitoring and recent sign-ins.
- Removed the IP tool helper sentence and the discovery attribution footer.
- Report downloads: production URLs are rooted at the canonical HTTPS APP_URL
  and report links now live 24 hours instead of 30 minutes, fixing the proxy /
  expiry “Invalid signature” 403.
### 2026-11-25 — navigation loader dedupe

- The loader no longer replays twice across a full-page navigation: a click shows
  it immediately, and the destination page clears the marker and dismisses it as
  soon as it is ready instead of holding it for the 1.1s brand delay again.
- Links handled in place by Livewire/Alpine (`wire:click`, `wire:navigate`, `x-on:click`)
  and same-page query/hash links no longer trigger the navigation loader at all.
### 2026-11-26 — navigation latency, loader hand-off and source health

- App shell and dashboard links now use Livewire `wire:navigate` for SPA-style
  transitions, with a thin top progress rail wired to `livewire:navigating` /
  `livewire:navigated` and to every Livewire commit. This removes the CSS/JS/font
  reload from routine dashboard navigation and gives every click immediate
  feedback instead of a dead second.
- Full-page navigations no longer replay the loader: a small head script marks
  the destination before first paint, and the loader also refuses to clear the
  navigation marker when it is dismissed mid-hand-off. The loader clears the
  skip flag after dismissal so later full-page actions still get it.
- Deep-scanner concurrency is capped (`TRACELESS_DEEP_CONCURRENCY`, default 8,
  max 32) in the bridge; curated scans keep the existing per-host interval and
  6-worker cap. New admin **Source health** page shows verdict/unknown/blocked
  rates per source for 7/30/90 days, so a blocked source cannot masquerade as a
  clean result.
- Tests: 227 PHP / 999 assertions, 17 Python scanner tests, Pint clean.

### 2026-11-27 — guest quick scan + auth story carousel

- `Scan my footprint` now opens a public `/quick-scan` page instead of the
  register screen: name, email and public username, mandatory ownership
  confirmation, then a real 10-source curated scan (the Python worker's
  `--limit 10`) with inline results. Nothing is written to the database; the
  results live in the browser session, the endpoint is rate-limited, and name/
  email are only used to prefill signup.
- Every result is explicitly represented as found, no public match, or
  unverified when a source blocks/does not answer. Below the results, deep scan
  and monitoring hand off to free account creation / sign-in.
- Sign-in and register screens now have a five-slide Alpine story carousel beside
  the form (what can be found, what attackers can do, starting 2027 cleaner, deep
  scan time, crawlers across public sources), while keeping the existing video
  background. Quick-scan name/email prefill the auth forms.
- Added guest quick-scan tests (consent, validation, honeypot, transient results)
  and auth/landing CTA coverage. Tests: 233 PHP / 1,036 assertions, 17 Python,
  Pint clean.

### 2026-11-28 — first-visit landing film + quick-scan result focus

- Added a first-launch, full-screen landing intro from `intro.mp4` (transcoded
  HEVC → browser-safe H.264/AAC). No controls and no skip button; completion is
  persisted in `localStorage` only after the `ended` event. A half-watched video
  therefore replays after refresh, while a completed one never does on that
  browser/device profile. The existing branded page loader is hidden during the
  film and shown for a full beat after it before landing.
- Audible autoplay is attempted first; blocked browsers fall back to muted
  playback with an explicit sound toggle, and only a hard autoplay block exposes
  a single “Play intro” control (not a skip). Background links are `inert` while
  the gate is up.
- Quick scan now has a scanning shimmer/spinner state on the submit button and a
  slow smooth scroll + scale-in reveal of the public results after Livewire
  returns. `quick-scan-complete` / `quick-scan-reset` events drive the transition.
- Added `docs/nigeria-public-probes.md`: CAC entity search is a public source;
  NIN and PVC are consent-based verification, not public probes; X posts and
  public giveaway pages are candidate public probes.
- Not changed: the claim “up to 3,885 public probes”. The scanner's documented
  worst-case budget is 3,885; a 4.8-billion-probe claim would be false without a
  real search-index provider. See the Nigeria note and scanner docs.
- Tests: 235 PHP / 1,044 assertions; Pint clean on 190 files.

### 2026-11-28 — Nigerian public source: Nairaland

- Added `nairaland.py` to the vendored `user-scanner` social modules. Nairaland
  member profiles are public at `nairaland.com/{username}`; the probe extracts
  only short public fields (location, gender, linked X handle, registration date,
  last seen), never follower/post lists.
- Nairaland sits behind a Cloudflare bot challenge for plain `httpx`; the module
  uses the repo's `impersonate_validate` curl_cffi helper with a warmed session.
  A 404 is `not_found`; a challenged or marker-less 200 is `unknown`, never a
  match. Live-tested against two real profiles and a nonexistent handle.
- Deep-scan budget is now 5 × 733 + 220 + 5 = **3,890** worst-case probes.
  Updated `SCANNING.md`, README and the quick-scan deep-scan copy.
- CAC remains a public entity lookup; NIN and PVC remain consent-based
  verification, not public probes. See `docs/nigeria-public-probes.md`.

### 2026-11-28 — top-10 social quick scan + admin audit

- Quick scan now covers the requested top ten social sources: Facebook,
  Instagram, X, LinkedIn, TikTok, YouTube, Reddit, Telegram, Snapchat and
  Pinterest. The fast path uses nine WhatsMyName profiles plus the public
  user-scanner LinkedIn module; it returns ten source cards in about 17 seconds
  in local tests.
- Email registration is checked on the four of those ten with a public email
  module: Facebook, Instagram, X and Pinterest. The other six are explicitly
  labelled username-only rather than claiming an email result.
- Every successful guest scan is written to the protected `quick_scan_records`
  table with name, email, username, per-source outcomes, green sources and match
  counts. `/admin/quick-scans` shows the audit trail to admins with green-source
  badges; no member account or public page receives the data.
- Consent/disclosure copy now states that quick scans are retained for admin
  review. The reset action is a plain GET link to avoid the Livewire 419 reset
  failure.
- Tests: 236 PHP / 1,067 assertions; 17 Python; Pint clean.

### 2026-11-29 — intro audio/mobile/crawler timing

- Audible autoplay is attempted first. Where the browser blocks it, playback
  continues muted and the first pointer/key gesture automatically turns sound
  on; the on-screen control then lets the viewer sound off. A fully blocked
  player’s fallback Play control now starts with sound.
- Mobile intro uses a dynamic viewport (`100dvh`) with full-bleed cover video,
  safe-area HUD and no scroll; tested at 390×844.
- Landing crawlers are no longer started during the film. `landing-fx` waits for
  `traceless:intro-complete` and for the post-film loader to clear before creating
  the two crawler overlays. Verified absent during the intro and present after.
- Docker now installs the tracked Nairaland scanner override at build time, so
  deep scans do not depend on a writable upstream clone at runtime.

### 2026-12-03 — production moved to InterServer

- New production host: InterServer KVM Linux VPS in the US, `69.10.50.183`,
  Ubuntu 26.04, 1 slice (~1.6 GiB visible RAM), 38 GB SSD, 3 GiB total swap.
- Docker Engine 29 + Compose 2.40; app image
  `ghcr.io/orrddy/traceless:5217964978663e0498e23be868c4132a1a64f375` runs as a
  single container with nginx, PHP-FPM, scan/default queues and scheduler.
- Caddy 2 terminates TLS for `traceless.orrddy.store`; Let's Encrypt certificate
  issued 2026-12-03, expires 2027-03-03.
- Vercel DNS: removed the Altare CNAME and added `A traceless 69.10.50.183`.
- Neon Postgres kept; all migrations including `quick_scan_records` applied.
  Existing scans/findings and admin audit data are intact.
- Fixed two VPS-specific issues: dropped Altare's libpq `endpoint` option and
  set `HOME=/var/www` so queue workers no longer attempt to read a client
  certificate under `/root`.
- Live verification: `/up`, `/`, `/quick-scan`, `/media/intro.mp4` all 200;
  real ten-source quick scan returned six username matches and persisted the
  admin audit row, which was then removed from QA.
- SSH is key-only; the exposed initial root password was rotated. UFW allows
  22/80/443 only. Daily `/data` tar backup at 02:15 with 14-day retention.

### 2026-12-07 — dark theme is the first-visit default

- Landing, auth, quick-scan and signed-in app layouts now render with the dark
  class by default and use a dark browser theme-color.
- An explicit light selection in localStorage is still respected; the existing
  toggle updates the stored choice, theme class and browser chrome.

### 2026-12-07 — PUBLIC SURFACE launch film

- Built a 30s cinematic launch film in rag-output/cinematic/.
- Hyperframes-authored composition, deterministic Chromium frame renderer, live
  Three.js Earth, real product UI, GSAP camera/scene timeline.
- Original VO plus synthesized sound design; 48 kHz/24-bit master at -13.9 LUFS /
  -1.0 dBTP.
- Delivered 4K and 1080p H.264/AAC files, poster and storyboard.

### 2026-12-07 — Crisp help launcher

- Added a bottom-right “Ask me anything” launcher on marketing, auth, quick-scan
  and signed-in app layouts.
- Crisp is not loaded on paint; the script and third-party cookies are created
  only after an explicit chat click.
- The custom launcher pulses three times at most after an idle/error confusion
  signal, respects reduced motion and never loops.
- CSP now allows only the Crisp domains needed for script, styles, fonts, images,
  WebSockets and frames.
- Helpdesk/AI training remains pending because the Crisp workspace has no
  Knowledge Base configured yet.

### 2026-12-07 — Crisp Help Center knowledge base

- Curated 23 answer-first articles across six categories for Crisp Knowledge
  Base: start here, scans/sources, results/evidence, removal/monitoring,
  privacy/account and beta/support.
- Added paste-ready ll-articles.md, structured crisp-helpdesk.json, a CSV
  review copy, Crisp AI instructions and a dry-run-tested MCP importer.
- Content uses verified limits only: 10 quick-scan sources, 4 email-supported
  sources, deep scan 3,890 worst-case probes, public sources only, free beta.
- Crisp workspace still has no Helpdesk configured and the supplied REST API
  key is rejected as invalid; the MCP token works. Production was rolled back
  from the dead chat launcher until the website/chatbox is configured.

### 2026-12-10 — Launch-day hardening

- Verified app, queues, scheduler, certificate and public pages.
- Crisp AI is live and answered the deep-scan question with the correct 3,890
  worst-case probe count.
- Replaced the empty storage-only backup job with a real Neon pg_dump, a
  root-only env backup and the storage archive. 14-day retention; first dump
  verified with pg_restore --list.
- Replaced privacy/terms/security "operator of this deployment" placeholders
  with traceless@orrddy.store.
- Allowed Crisp's blob web worker in CSP to remove the console violation.
- Remaining content task: publish the 23 imported Crisp Help Center drafts and
  refresh AI training; AI answers already work.
