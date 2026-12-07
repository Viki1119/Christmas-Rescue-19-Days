# THE CHRISTMAS RESCUE — Version 3

A painterly winter-village adventure with 15 private participant homes, one teacher house, one-time curtain intro, individual home codes, room decoration, and a 19-day calendar.

## What's included

- Full-screen hand-painted winter village artwork, 15 separate clickable cottage hotspots and responsive layout.
- One-time opening-curtain scene (per browser).
- 15 private house codes generated on the server; codes are shown only in the teacher dashboard and to the resident after entering.
- One house per participant. A code belongs to exactly one house. The same code can be used on another device to return to that same house.
- Name and English level A1–C2 are saved when the house is first claimed.
- Room decoration: add and drag furniture/decor, save the layout to the shared database.
- House-specific progress and reward shelf.
- Separate village and calendar screens; original day 1–3 content for all six CEFR levels retained. Days 4–19 are clearly marked as coming soon until the remaining original activity content is added.
- Teacher dashboard protected by an `ADMIN_KEY` secret. Teacher can see all house codes and assigned residents.
- User-selected music plays locally in the current browser; audio is not uploaded.

## Important: one-time Cloudflare setup required

This version uses Cloudflare D1 so house occupancy, house codes, furniture and progress are shared across different devices. The app will not support shared sign-in until D1 and the admin secret are configured.

1. In Cloudflare Dashboard, open **Workers & Pages → D1 SQL Database → Create database**. Name it `christmas-rescue-db`.
2. Copy the database ID from the database details.
3. Open `wrangler.toml` and replace `REPLACE_WITH_YOUR_D1_DATABASE_ID` with that ID.
4. In the connected GitHub repository, upload the contents of this folder to the repository root. Keep any unrelated existing files only if they are still needed; use this `wrangler.toml` as the Worker configuration.
5. In Cloudflare, add the Worker secret **ADMIN_KEY** (Settings → Variables and Secrets). Choose a strong private password and do not put it in GitHub.
6. Deploy. Open the new D1 database → **Console** and paste/run the SQL from `migrations/0001_init.sql` once. (Alternatively, apply it with Wrangler: `npx wrangler d1 migrations apply christmas-rescue-db --remote`.)
7. Open the site and use the **Teacher** button. Enter the same `ADMIN_KEY`. The dashboard initializes the 15 houses and generates their codes. Give each participant only their assigned code.

If the project is deployed through GitHub integration, a change to `wrangler.toml` will trigger a new deployment. Check the deployment log for D1 binding errors. Do not share the admin key or the teacher's house-code list publicly.

## How the house-code flow works

- Teacher opens the Teacher dashboard and sees the 15 generated codes.
- Teacher privately gives each participant one code.
- Participant selects the matching house on the village map, enters the code, their name and English level.
- The server verifies that the code belongs to the selected house and claims the house if it is still empty.
- The resident can use that same code on another device to return to the same house. The code is the access credential, so it must be kept private.

## Notes / current limits

- This is the next functional foundation, not the final complete game. Day 1–3 learning content is present; days 4–19 and the full story/dialogue sequence still need to be authored and added for all six levels.
- The first-time curtain is remembered by the browser. Clearing browser data can make the intro play again.
- The current furniture editor saves emoji-based decor positions. It is a working interaction prototype; the next art pass should replace these symbols with original illustrated furniture assets.
- The teacher dashboard currently lists codes and occupants. More controls (reset house, change assigned level, unlock day, inspect submissions) can be added in a later admin iteration.
