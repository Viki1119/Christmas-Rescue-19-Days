# Cloudflare D1 — data protection rules

The connected D1 database `christmas-rescue-db` is production data.

## Protected infrastructure

- Do not delete, drop, truncate, recreate, replace or reset the D1 database.
- Do not change or remove the Worker `DB` binding or point it at another database.
- Do not rewrite or reorder an already-applied migration. This release adds no migration.
- Do not expose `ADMIN_KEY` in browser code, source control, screenshots or chat.
- Do not run a deploy if `wrangler.toml` contains a placeholder database ID.

## Before a live deployment

1. Verify that Worker `christmas-rescue-19-days` still has binding `DB` connected to `christmas-rescue-db`.
2. Verify the current production branch and inspect the code diff.
3. Keep a current D1 backup outside the repository and verify that it contains the expected 15 house records. Never test restoration over the live database.
4. Confirm that the release does not add or apply a migration.
5. Deploy only after the backup and binding checks pass.
6. After deployment, confirm the same 15 house records, residents, access codes and learning progress remain available.

## Explicit teacher actions in v6

The teacher dashboard is protected by the existing server-side `ADMIN_KEY`. Reset and transfer operations are not available to participants.

- **Reset one house:** requires the admin key again and an explicit confirmation checkbox. It clears only the selected house's owner, level, room furniture and learning progress. The house ID/name remain, and the old access code is rotated so the previous code no longer works.
- **Transfer one resident:** requires the admin key again and an explicit confirmation checkbox. It moves the selected resident, level, room furniture and learning progress into a currently empty house. The source house becomes empty and its old access code is rotated. The destination keeps its own house code.
- These actions are intentional record changes requested for the teacher interface. They are not database resets and do not delete the other 14 house records. Verify the backup before using them.

## v6 database compatibility

- Existing `houses` table is used as-is.
- No SQL migration is added, modified or executed.
- The D1 binding remains `DB` and the database ID in `wrangler.toml` is the existing verified ID.
- Participant room furniture and progress use existing JSON columns. Uploaded images and cactus-tree ornaments are browser-local and are not stored in D1.
