# Manchester Storm Game Day Hub — Pass 6

Fan-facing Share Photos prototype, built on Pass 5. Home and Upcoming Fixtures visuals remain unchanged.

## Run in VS Code
Extract the ZIP and open the folder containing `package.json`. Copy your three licensed font files into `public/assets/` with these exact names (fonts are not redistributed):

- `United Sans Cond Black.otf`
- `United Sans Cond Medium.otf`
- `United Sans Cond Light.otf`

Run `npm install`, then `npm run dev` with Node 20.19+ (22 LTS recommended). For a production build run `npm run build`.

## Pass 5
- Click the home fixture card or UPCOMING FIXTURES to open `#/fixtures`; the arrow or browser Back returns to the hub. Hash navigation works without server route rewrites.
- 18 remaining scheduled home games from 26 Dec 2026 to 4 Apr 2027, grouped by month, with opposition crests and individual standard Ticketmaster links. Links open in a new tab.
- The schedule and team library are in `src/fixtures.js`. All ten teams are included. The original crests are preserved without distortion. Both screens share the same data. The list excludes fixtures once their scheduled face-off is reached, in UK time. The home panel displays TODAY'S GAME on matchday and advances at UK midnight; it does not pretend to have live scores. When there are no more fixtures, both pages show an empty state.
- No Firebase, live scores, results, league table, featured fixture duplication, or away fixtures. Other features and store behaviour are unchanged.

## Source and schedule caveats
Snapshot checked 17 Dec 2026 against https://www.manchesterstorm.com/game-centre/fixtures and the individual ticket destinations from https://www.manchesterstorm.com/first-game. Face-off times follow the club's Game Centre. The ticket pages for 10 Mar (19:30 vs club 19:00), 24 Mar (18:00 vs club 19:30), 3 Apr (17:30 vs club 19:00), and 4 Apr (16:30 vs club 18:00) show different event times; verify with the club before launch. The Feb 11 ticket page was accessible but its current time was not independently confirmed. Links are not a guarantee of availability. Schedule is local/static and may change; edit `src/fixtures.js` until fixture Firebase integration in a later pass.

## Validation
JSX transpilation passed. Isolated Chromium tests using the local React runtime and embedded assets (local navigation blocked by the test environment) passed at 320, 390 and 480px widths: all 18 rows, five month groups, three font weights, all crests, no horizontal overflow, internal navigation, browser Back and store modal. Home screenshots were pixel-identical to Pass 4 at each tested width. Data checks also passed for UK face-off filtering, date rollover, daylight saving, and empty state. Full React 18/Vite production build remains unverified because npm registry access was unavailable in the previous pass and the dependencies are not installed here. No fonts are included in the ZIP.

## Pass 6 — Share Photos
- SHARE PHOTOS opens `#/photos`. Three options: TAKE PHOTO (native camera request), UPLOAD IMAGE (native image picker), and MY POSTS. Actual picker behaviour depends on the device/browser; desktop typically opens a file chooser for both.
- Both inputs lead to the same preview. CHANGE PHOTO returns to the three options. The checkbox is mandatory and reset on new selection. SUBMIT PHOTO is disabled until consent and while saving.
- Images are resized to at most 1600 px on their longest side and re-encoded to JPEG at 85% quality in the browser. Original metadata is not retained. Unsupported image formats are handled with an error (JPEG/PNG recommended); input files over 30 MB are rejected.
- A successful save opens PHOTO SUBMITTED with explicit local-test wording. Continue returns to Share Photos. My Posts is a two-column gallery, newest first, with an empty state.
- Local prototype uses IndexedDB (`storm-game-day-photos`), scoped to the current browser and origin. Clearing site data, changing browser or server origin can remove access. Photos are not uploaded or sent to Storm. No Firebase, moderation, approval statuses, admin interface or carousel are included. Consent text is a draft for club approval before real deployment.
- All ten crests, the header pattern and store logo are bundled; fonts are intentionally excluded.

## Pass 6 validation
JSX/JS transpilation passed. Chromium isolated rendering with the locally available React runtime passed at 320, 390 and 480 px. Home and fixture screenshots were pixel-identical to Pass 5. File chooser selection, preview, resizing, mandatory consent, confirmation, My Posts including returning from the hub, and store modal were tested. Browser navigation is blocked in this environment; the isolated UI test used an in-memory IndexedDB test double, not real persistent storage. Actual persistence across reload, mobile camera/photo picker behaviour and the React 18/Vite production build remain to be tested on the user's machine.

## Pass 6A — Photo layout and My Posts viewer
- Photo-specific styles are imported by the React component (`src/SharePhotos.css`) instead of depending on additions to the public stylesheet. Original Pass 6 typography and layout retained. Removed the three requested introductory and empty-state descriptions. The small yellow back arrow has no button background.
- My Posts tiles open an enlarged, uncropped photo in a branded modal with an X and DELETE PHOTO. Deletion requires confirmation and removes the record from IndexedDB; failures leave the photo intact.
- Local prototype only: deleting removes the saved image on this browser/origin. There is no live carousel or Firebase yet. Future integration must remove withdrawn photos from the shared rotation as well.
- All other pages, assets, and device detection are unchanged. Keep your existing licensed font files in `public/assets/`.

### Pass 6A validation
Local React/Chromium tests at 320, 390 and 480 px passed: removed descriptions, gallery tile viewing, X to close, cancel deletion, confirm deletion, deleted record absent on reopening My Posts, consent and submission. Tests used an in-memory IndexedDB substitute, not real browser persistence. Home and fixture component code and shared styles are unchanged. Native camera, real storage persistence and full Vite build still require verification on the user's machine.

## Pass 6B — Consent and confirmation copy
- The permission checkbox uses the concise uppercase text: I GIVE PERMISSION TO DISPLAY THIS IMAGE. The exact statement remains saved with each local submission. Club approval of the privacy notice, rights of other people pictured, safeguarding and withdrawal process is still required before launch.
- Removed the local-testing paragraph from the confirmation modal at the user’s request. The UI is still a local prototype, with no network upload or carousel; do not deploy to fans as a live submission service until connected to Firebase.
- No other UI or functionality changes.

## Pass 6F — Camera, menu spacing and direct deletion
- Desktop TAKE PHOTO now requests video-only webcam access through `getUserMedia`, shows a live preview and captures a still into the existing consent flow. Camera access requires localhost or HTTPS and user permission. Denial/unavailability shows an error rather than opening the library. Camera tracks stop when capturing, leaving the camera page or unmounting the component. Mobile retains the native `capture=environment` request; actual picker behaviour is browser-dependent. UPLOAD IMAGE is unchanged.
- Increased the gap between the Share Photos introduction and menu from 24px to 40px (36px below 360px). No change to spacing between buttons.
- DELETE PHOTO now removes the record immediately after successful storage deletion, without a second confirmation. The viewer closes and the tile is removed; failed deletion leaves it intact. No Firebase or rotation exists yet.
- JSX transpilation and isolated Chromium UI tests at 320, 390 and 480px passed with a simulated camera stream and in-memory storage, including capture, consent, single-click deletion, home and fixtures pixel comparisons, navigation and store modal. Camera denial, back-navigation track cleanup and mobile capture input routing also passed simulated tests. Real webcam/native phone behaviour, persistent IndexedDB and the full Vite build still need verification on a real device.

## Pass 6H — shared branded footer

The shared footer uses the supplied Manchester Storm wordmark, five centred social icons, and an AO Arena logo slot on the right, with the existing hazard stripe and height retained. The AO Arena attachment was unavailable as a separate file in this environment. Copy your original AO Arena WebP to `public/assets/ao-arena.webp` (transparent background recommended). Until then, the browser requests the official SVG at `https://www.manchesterstorm.com/ao-arena-logo.svg`; if neither loads, plain green AO Arena text is shown rather than a broken image. No other page or feature changes. Existing fonts remain user-supplied in `public/assets/`.

## Pass 6I — subpage header crest
The existing Storm crest appears in the right-hand grid column of the Upcoming Fixtures and Share Photos headers, including My Posts and camera/preview states. The back control and title retain their positions; the home masthead and footer layout are unchanged. The supplied AO Arena WebP is now bundled, replacing the need to copy it separately. Retain your three local font files.

## Pass 7 — Player of the Game demo
- `#/potg` opens the five-player ballot from the existing home menu. The ballot is permanently open for the demo, and candidates are in shirt-number order.
- The original supplied player WebPs are included in `public/assets/players/`; CSS crops the display to head and shoulders, retaining the original white backgrounds. No generated replacements.
- `src/potg.js` defines the five-player library and ballot (`DEMO_BALLOT`), with separate read/save functions for eventual Firebase integration. The browser stores one vote per demo ballot, not a real match vote. No Firebase, admin controls or vote totals are implemented.
- To demonstrate a fresh vote again, clear the site's local storage key `storm.potg.vote.demo-potg-1` in DevTools (Application > Local Storage), then reload. No reset control is exposed in the fan-facing interface. A private browser session is another option.
- Existing home, fixtures, photos, store and footer design retained. Patterned modal backgrounds remain parked. Keep the three original font files in `public/assets/` (not redistributed).
- Pass 7 verification: JSX transpilation and browser checks at 320, 390 and 480px using a local React runtime, embedded assets and simulated local storage. Selection, vote submission, repeat-visit state, back navigation, other existing routes and store modal passed; the actual Vite production build and browser persistence on a served origin were not tested in this restricted environment.

## Pass 7A — POTG refinement (supersedes the Pass 7 confirmation flow)
- The ballot now references the 26 December 2026 Guildford fixture in `src/fixtures.js` through `DEMO_BALLOT.fixtureId`. This fixed demo ballot deliberately does not roll to another match automatically; admin configuration will supply the real fixture later.
- Compact fixture panel reuses the home card background and shows date, crests and club names. No simulated live scores.
- Original player photos retained; transparent WebP derivatives remove the connected white backdrop without recreating the players. The voting cards use the derivatives, enlarged portrait areas, yellow numbers without hashtags, and tightened name spacing.
- Select a player: SELECT YOUR PLAYER becomes PLAYER SELECTED. Submit: button becomes a disabled VOTE SUBMITTED confirmation; selected card stays highlighted, others dim and their circles disappear. No popup or return button. Top-left arrow remains home navigation.
- Existing local demo ballot ID and saved vote are preserved. To cast another demo vote, clear `storm.potg.vote.demo-potg-1` from localStorage or use a fresh private browsing session. Firebase is not connected.
- Tested with local React runtime, simulated localStorage and browser rendering at 320×740, 390×844, 480×900. All five cards and the submit button fit at those sizes. Verified selection, saved-state restoration, fixture assets, disabled voting after submit, navigation and Store modal. Full Vite production build and actual browser storage persistence were not tested.
- Only `src/PlayerOfTheGame.jsx`, `src/PlayerOfTheGame.css`, `src/potg.js`, this README and the five new cutout assets differ from Pass 7. Keep your own three font files in `public/assets/`.

## Pass 8 — Air Hockey prototype

Air Hockey Challenge now routes directly to `#/air-hockey`. Drag the yellow striker within the lower half using touch or mouse; arrow keys also work while the rink is focused. The opponent is a first-pass CPU. After a three-second countdown the match runs for 60 seconds of active gameplay; when the browser is hidden the simulation pauses. Basic scoring is already included so a complete test match is possible: goal +100, qualifying save +10, conceded goal −50, win +100, score floored at zero. Saves require a CPU-originating, goal-bound shot stopped near the player's goal and redirected upwards. This is a provisional definition for playtesting. Position displays a dash until a real leaderboard exists. The result contains no player-entered text. Play Again restarts; X returns to the hub. No Firebase, audio, competition registration or sound assets are included.

Jingle Beams' velocity integration, mirrored rail rebound, coordinate mapping and relaunch patterns informed the standalone engine. Circular momentum collisions, opponent logic and fixed-step timing are new. No original Mission Control assets are transferred. Existing app styling and other pages are unchanged except for the Air Hockey route/menu link.

Run engine tests with `node tests/airHockeyEngine.test.mjs`. JSX transpilation and browser layout/drag/navigation were tested at 320, 390 and 480px with a local React runtime; a complete countdown/match/result/replay browser test passed at 320px. Full Vite build and physical touch-device testing are not verified. Opponent difficulty, puck behavior and final visual design remain prototype work. Use your three original fonts in `public/assets/` as before.

## Pass 8A — Gameplay refinement
- Faster player target tracking (900 → 1560 world units/sec), with edge-grab offset preserved and fixed-step render interpolation (no interpolation across puck relaunches). Puck maximum speed 720 → 630. No change to rink size, markup appearance, scoring, duration or result design.
- Passive player collisions lose more energy than active strikes. CPU uses a reaction interval of 140ms, predicts reflected shots to defend, and attempts direct or banked shots around the player's position. The defence is deliberately imperfect, with lower movement speed than the player. Serves follow a deterministic sequence of varied angles. No random difficulty changes.
- Run `node tests/airHockeyEngine.test.mjs` for regression tests. Original Pass 8 goal-line parking produced 11–0 (1220 points); revised code produces 0–1 (0 points) at that same location. 380 sampled stationary positions yielded no wins (maximum 60 points); this is a finite sample, not proof against all exploits. Eight active scripted controllers produced five wins, two draws and one loss. These are synthetic gameplay tests, not human difficulty ratings. Further touch-device playtesting is needed.
- Local React/Chromium checks passed at 320×740, 390×844 and 480×900: countdown, mouse drag, layout and back navigation. JSX transpilation passed. Full Vite build and physical touch responsiveness have not been verified. No audio transferred. All assets and other app pages unchanged. Fonts remain user-supplied.

## Pass 8B — Difficulty balancing
- Player movement, interpolation, passive restitution, puck maximum speed (630), timer and scoring unchanged. CPU decision interval 140 → 220 ms; non-striking movement speed 195 → 156 world units/sec (−20%), active CPU drive remains 285. A small deterministic aiming offset varies by serve. Goal opening 110 → 121 world units (+10%) at both ends; the SVG uses the same constant. Active player collision impulse gains up to 10%, still subject to the existing puck speed cap.
- Engine regression tests: all passed. The same eight scripted active controllers averaged 4.125 goals (Pass 8A: 1.875), with seven wins and one draw (previously five wins, two draws and one loss). Parking at centre of own goal produces 0–3 and zero points. None of 380 sampled stationary positions won; maximum stationary score was 50 points, so this is not a proof against all passive scoring or exploits. One of seven specifically tested parking positions now draws 0–0; regression allows draws with zero points, still requiring no goals or points in those seven cases. These are synthetic tests, not human difficulty results.
- Local React/Chromium checks at 320×740, 390×844 and 480×900 passed countdown, mouse drag, layout and back navigation; JSX transpilation passed. Physical touchscreen testing and full Vite production build remain unverified. No audio added. Existing fonts remain user-supplied. Only engine, engine tests and this README changed from the Pass 8A ZIP.


### Pass 8C — start flow and initial rink visual polish
- Opening Air Hockey shows a START GAME dialog over the frozen rink. The match clock and simulation begin only after the 3-2-1 countdown. Closing returns to the hub. PLAY AGAIN starts a fresh countdown.
- Removed the visible running challenge points panel and drag instruction; final points calculation and result remain.
- Expanded the rink into available space and added ice gradients, goal creases, center crest, dimensional striker/puck shading. Engine unchanged from 8B; no audio or changes to other pages.

## Pass 8F — arcade visuals
- The full-opacity centre-ice crest spans approximately 43% of the rink width, with the visible artwork centred by its crop/viewBox. The original crest file is unchanged.
- Brighter ice, blue centre circle, stronger markings, outward purple rail glow, and dark strikers with illuminated yellow/purple trim. No side panels.
- Countdown is a compact centre badge; goal events briefly highlight the relevant scoreboard column and goal opening, without full-rink overlays or goal text.
- Engine, collision bounds, piece radii, controls, duration, scoring and all other pages unchanged. No audio added.
- Engine tests and browser checks at 320×740, 390×844 and 480×900 passed with a locally bundled React test runtime; full Vite production build and physical touchscreen testing not verified. Font files remain user-supplied in public/assets/.

### Pass 8G — centre crest and EIHL puck
- Visible centre crest is 112 world units wide (35% of rink width), centred, at 65% opacity.
- Puck uses a matte dark face and bevel with the supplied, unmodified `public/assets/EIHL-logo.svg` in original colours, fitted into a 13.5-unit square (75% of the puck diameter).
- No physics, hitbox, scoring, striker or other page changes.
- Engine tests passed; local React browser harness passed at 320, 390 and 480px widths, including start, countdown, drag, navigation and replay. Full Vite production build and physical device playtesting remain unverified.

### Pass 8J — Travelling border highlight
Shared decorative `BorderShine` component on the home and POTG fixture panels, Share Photos feature panel, in-app camera preview, selected photo preview, and air hockey rim. Five-second clockwise loop with a graduated lavender-white highlight; the rink uses a brighter two-pixel highlight. The overlay is pointer-transparent, measures the existing container, and is suppressed when reduced motion is requested. No animation added to buttons, gallery tiles, the scoreboard, header, footer or native mobile camera UI. No gameplay or scoring changes.

### Pass 8K — softer border reflections
Two opposing soft lavender highlights, 12-second revolution, approximately 35% combined peak opacity. Retained on the existing five non-game panels; removed from the rink (permanent glow retained) and added to START GAME and CHALLENGE OVER dialogs. No changes to gameplay or countdown.
