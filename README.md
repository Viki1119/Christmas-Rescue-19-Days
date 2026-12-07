# THE CHRISTMAS RESCUE — Version 4 preview

A continuation of the supplied Cloudflare Workers + D1 project. This version keeps the existing project structure, Worker endpoints, D1 migration and original Day 1–3 learning content.

## Version 4 changes

- Participant preview access no longer requires registration, passwords, private house codes or an API key.
- A participant can choose any of the 15 houses, enter a display name and CEFR level, and open the room.
- Guest house selection, progress, rewards and room layout are saved in the current browser's local storage.
- Existing Cloudflare Worker and D1 code remain in place. The database and `ADMIN_KEY` secret are not deleted or changed.
- House numbers are drawn on the front facade of each house illustration; the 15 house icons have architectural variations.
- The participant room has a dark, unlit fireplace portal into an interactive Magical Realm preview, featuring the giant cactus tree, lanterns and an elf.
- The Magical Realm includes a level-adjusted English word mini-game.
- The room supports adding and dragging decorations, plus local image uploads (PNG/JPEG/WEBP/GIF). PNG transparency is preserved.
- The cat has pet/feed interactions and simple reactions.
- The teacher's house is directly explorable in preview mode and includes a cat and a dog.
- The shared Christmas tree has a local preview decoration panel.
- The 19-day calendar has a red Christmas palette. Days 1–3 remain playable; days 4–19 are marked as coming soon.
- Music volume control has been added. Music files are selected by the visitor and stay in the current browser.
- The opening curtain has a symmetrical decorative divider.

## Important preview-mode limits

Guest mode is intentionally local to the current browser. A guest's house choice, uploaded pictures, room layout, shared-tree preview decorations and progress are not synchronized to other devices or participants. Clearing browser site data can remove this local preview data.

Image uploads are kept as browser-local data URLs, with a 1.2 MB per-image limit in this preview. This is not a shared server upload system. A later storage implementation will be needed for cross-device images and shared participant rooms.

The teacher house preview is open so the interface can be tested. The separate administrative dashboard remains protected by the existing Cloudflare Worker `ADMIN_KEY`. Never place the secret in public source code or share it in chat.

## Run locally

1. Extract the ZIP.
2. Open the project folder containing `wrangler.toml` in VS Code.
3. For a quick static preview, serve the `public` folder using a local static server. The front end calls `/api/state` opportunistically; if the API is unavailable, it falls back to local guest mode.
4. For a full Worker/D1 development session, use the existing Cloudflare setup and a correctly configured D1 binding.

## Cloudflare deployment caution

`wrangler.toml` in the supplied project contains `REPLACE_WITH_YOUR_D1_DATABASE_ID`. Do not run a Wrangler deployment with that placeholder. The existing Cloudflare dashboard binding may already be configured independently; verify it in Cloudflare before changing deployment settings. This version does not modify the D1 schema or require new secrets.

## Version 5 additions

- Participants can export their current browser-local save to a JSON file and import it again for the same house.
- Import validates the save format, house number, CEFR level, chapter numbers and local decoration data before applying it.
- The admin house register now clearly identifies itself as read-only and shows house/occupancy totals. No participant records can be edited from this view.
- `DATA-SAFETY.md` contains the mandatory Cloudflare D1 backup, verification and non-destructive update procedure.

## Data protection status

This release makes no database changes and adds no migrations. `worker.js`, `wrangler.toml`, and `migrations/0001_init.sql` are preserved from the supplied v3 source. The live Cloudflare D1 database has not been accessed or backed up from this workspace. The JSON export feature backs up only local preview progress; it is not a D1 database backup.
