# v11 — village restoration (stage 1–2)

## Fixed (root causes)
1. **Startup crash in app.js.** `$('#joinBtn').onclick=…` ran on a button that no longer exists in index.html, so the whole script stopped before any house was drawn. The handler is now guarded.
2. **Story/calendar data never loaded.** `adventure-data.js` (24 days × A1–C2) and `visual-novel.js` (24 chapters) were not referenced by index.html. Both are now loaded before app.js.
3. **Header controls** (Choose music / Your music / volume / Teacher) had no flex container and broke onto several lines.

## Village
- 15 homes in 3 rows × 5, standing on the snow (positions in `POSITIONS`, app.js).
- Clear horizon: night sky above, snow below, bright horizon band.
- Two horizontal roads between the rows with connecting paths; the lower street stays separate.
- Fir trees between the houses; the Teacher's House stands apart, above the first row.
- Chimney smoke from every house, placed on each illustration's real chimney (`CHIMNEYS`, app.js); occupied houses glow.
- Houses are real buttons: click → entry form (house code), tested.

## Not touched
`worker.js`, `wrangler.toml` (database_id unchanged), `migrations/`, D1 data.

## Still to do (see spec stages 3–14)
Rooms/fireplace portal check, calendar, novel flow, enchanted settlement function, tree, workshop, 7 games, market, admin, finale.

## v12 — enchanted settlement houses are portals
- The 15 houses in the enchanted world are no longer rooms: each teleports (short portal animation) to a shop or mini-game.
- Mapping (edit `PORTALS` in app.js): 01 Word explorer · 02 Gingerbread recipe · 03/09/11–15 Winter market · 04 Catch snowflakes · 05 Ornament studio · 06 Snowy race · 07 Winter memory · 08 Winter spelling · 10 Toy workshop.
- Existing rules kept: market/race need a house login; the ornament studio opens only after the cactus becomes the tree.
- Known: the cactus/tree art overlaps house 13 on that map (to be redone in the Great Tree stage).

## v13 — real visual novel, started by the fireplace portal
- NEW `openNovel()` player (app.js + style.css): full-screen scene, character portrait, dialogue box at the bottom, Next (click / Space / Enter / →), typewriter text that completes on click, **Skip chapter**, **Short recap**, close, chapter end card, choice screens (7 chapters have choices with reactions).
- Uses the existing `RESCUE_NOVEL` data: 24 chapters, each line in 6 versions (A1–C2) chosen by the pupil's level. Story is the same at every level.
- Flow now: moving in → letter → fireplace portal button → portal animation → enchanted world with **chapter 1 starting immediately** → end card "Go to the Great Tree" → tree page.
- "24-day story" list opens the novel for any chapter, marks read chapters with ✓, and progress (`answers.novel`) is saved to D1 through the existing /api/progress (no schema change). Tested after reload.
- Backgrounds: fireplace (ch. 1), toy workshop (workshop chapters), winter village (others).

## Local test method (nothing touches production)
Worker + a throw-away local D1 via `wrangler dev --local`; production D1 was never used.

## Known gaps
- Each novel chapter currently has only 2 dialogue lines — it works, but needs more content.
- `assets/winter-village.png` is a 2-byte broken file (not used by the new code).
- Great Tree circle of houses, 25th advent day, room furniture editing, shared tree rewards: not done yet.
