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
