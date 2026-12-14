# THE CHRISTMAS RESCUE — Version 6

A Cloudflare Workers + D1 Christmas learning village. This update preserves the existing `houses` table and uses the existing `DB` binding and `ADMIN_KEY` secret.

## Version 6

- Illustrated 2D winter village, cozy fireplace interior, market artwork, snow, twinkling stars, moving cars and chimney-smoke effects.
- The opening curtain appears on every fresh site visit; the gold divider is centered symmetrically.
- Participant access now uses the existing house access codes and Worker API instead of the old public local-preview house picker.
- House interiors open in a full-screen room view. Residents can move and remove decorations, interact with a walking cat, save their room and export a local backup.
- Ten-day Advent story, dated December 8–17. The original Days 1–3 content is retained; Days 4–10 add level-specific A1–C2 challenges.
- Correct-answer positions are shuffled each time a challenge opens.
- Each chapter includes a short story dialogue and a winter homework task for the next meeting.
- Mini-games: level-based word scramble and snowflake memory match.
- Christmas Cactus tree and a small ornament workshop. Ornaments are currently stored in the participant's browser, not shared between devices.
- Teacher administration remains protected by the existing server-side `ADMIN_KEY`.
- Admin can reset one selected house or transfer one resident and their progress to an empty house. Each action requires re-entering the admin password and ticking a confirmation checkbox. Reset/transfer revokes the old access code. The 15 house rows and house IDs remain in place.

## Data safety

- No migration was added or changed.
- The D1 database is not created, dropped, truncated, cleared or replaced by this package.
- The Worker binding remains `DB` and the database name remains `christmas-rescue-db`.
- `wrangler.toml` contains the already-verified database ID `30936146-a768-46a8-bf19-ac0d15d66a95`.
- The new admin actions affect only the explicitly selected house. Reset clears that house's resident, level, room furniture and learning progress, and rotates its access code. Transfer moves the selected resident, level, room furniture and learning progress to an empty destination, then clears the source and rotates the source access code.
- Uploaded room images and cactus ornaments remain browser-local. Standard room decorations and learning progress are saved through the existing D1 API.
- Never put `ADMIN_KEY` in public files or share it in chat.

## Important limitations

- The cactus ornaments and uploaded images are local to the browser; they are not yet synchronized across participants/devices.
- The 10-day view displays December 8–17. Previously stored progress for days 11–19 is not deleted; it is simply not shown in this 10-day calendar.
- The winter homework is a reminder/task prompt. It is not yet a teacher-reviewed submission workflow.
- The generated visual assets are based on the user's supplied reference images. Interactive houses remain SVG illustrations over the village artwork.

## Deploy safely

1. Keep the existing Cloudflare D1 database and `DB` binding unchanged.
2. Keep the existing Cloudflare `ADMIN_KEY` secret unchanged.
3. Replace the corresponding project files with the files in the v6 update package.
4. Review the changed files before committing to the configured production branch (`main`).
5. Deploy the Worker using the existing Cloudflare build pipeline. Do not run D1 migrations for this release; there is no new migration.
6. After deployment, test a participant login with an existing house code, save room decorations, complete a chapter, and check that progress remains after refresh.
7. Test reset/transfer only after confirming the D1 backup is safely stored. These admin actions intentionally alter the selected house record.

## Local preview

A static preview can be served from the `public` folder, but participant login and persistence require the Cloudflare Worker API and the connected D1 database.


## Version 6.2 — original illustration integration

- Replaced the village's CSS cactus/tree placeholders with the exact supplied `Cactus Christmas tree.png` and `main Christmas tree.png` artwork. The original file names are mapped explicitly to the correct story states.
- Replaced the large student room placeholder scene with an aligned 16:9 composition made from the supplied wall, fireplace/bookshelf, chair/rug/lamp, table/knitting and fire artwork.
- Replaced the teacher-house placeholder panel with a large illustrated room composed from the supplied teacher interior layers, with the supplied cat and dog artwork.
- Increased the room views to use almost the full available screen while preserving the illustrations' 16:9 proportions.
- Removed the village-map shortcut to the Advent calendar; the calendar entry remains available from the resident's home.
- Retained the original supplied image files under `public/assets/original/` for future edits.

### Safety and deployment note

This update does not modify `worker.js`, `wrangler.toml`, `migrations/0001_init.sql`, the D1 binding, the database ID, or the existing authentication/API implementation. No database migration is included or required for these visual changes. Existing server-side behavior remains dependent on the already-connected Cloudflare Worker and D1 database.


### Scope of this visual update

This package integrates the supplied central tree and room artwork, updates the story skip control and repairs static artwork paths. It is not a complete implementation of every feature in the larger specification. In particular, this release does not add a 24-window Advent calendar, a fully synchronized multi-user race engine, drag/resize ornament editing on the shared tree, an archive of former residents, or map pan/zoom controls. The existing Worker endpoints and D1 schema do not currently expose all of those workflows. They would need a separately designed, backward-compatible server extension before being described as complete.
