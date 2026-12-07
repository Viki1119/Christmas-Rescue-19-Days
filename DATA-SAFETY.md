# Cloudflare D1 — mandatory data protection rules

This project is a continuation of the existing Cloudflare Workers + D1 application. Treat the currently connected D1 database as production data.

## Non-negotiable rules

- NEVER delete, clear, truncate, drop, replace, recreate, or reset the existing D1 database.
- NEVER change or remove the existing Worker `DB` binding or point it at a new database.
- NEVER overwrite, remove, or regenerate participant houses, owners, access codes, progress, rewards, furniture, or any other existing records.
- NEVER rewrite or reorder an already-applied migration. Schema changes, if ever approved, must be additive, backward-compatible migrations only.
- Do not run `wrangler d1 execute` with destructive SQL, `wrangler d1 migrations apply` against an unverified database, or any deployment using the placeholder database ID in `wrangler.toml`.
- Do not expose `ADMIN_KEY` or any other secret in browser code, source control, screenshots, or chat.

## Required procedure before any live update

1. Open the Cloudflare dashboard and identify the exact existing D1 database `christmas-rescue-db` and the Worker currently using it.
2. Verify that the Worker binding is still named `DB` and points to that exact existing database. Do not change it.
3. Create a fresh D1 backup/export using the Cloudflare-supported dashboard export or the currently installed Wrangler version's documented D1 export command. Store it outside the project repository.
4. Verify that the export exists, has non-zero size, and can be inspected/restored to a separate temporary database. Never test restoration over the live database.
5. Record the existing table names, columns, row counts, and representative participant progress before the update.
6. Review the exact code diff and SQL diff. If a change needs a destructive operation or cannot be proven backward-compatible, STOP and ask the project owner for explicit approval.
7. Deploy only after the backup and compatibility checks pass.
8. After deployment, verify the same D1 database is still bound and confirm all previous houses, participants, access credentials, progress, rewards, and room settings remain intact.

## Current preview build status

The v5 preview in this archive does not include a D1 migration and does not change `worker.js`, `wrangler.toml`, or the existing D1 schema. It adds browser-local progress export/import only. Those JSON save files are not a D1 backup and do not replace the required Cloudflare database backup.

A live D1 backup has NOT been performed by generating this archive: this workspace has no authenticated access to the user's Cloudflare account or live database. Do not treat the ZIP as proof of a live backup or deploy it until the required Cloudflare checks have been completed.
