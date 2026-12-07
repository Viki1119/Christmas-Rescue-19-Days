# THE CHRISTMAS RESCUE — 19 Days to Save Christmas

Independent static preview build for Cloudflare Workers static assets.

## Files
- `index.html` — page structure and separate Village / Calendar views
- `style.css` — responsive visual system, 2D town, room interiors, animations
- `app.js` — map camera, individual homes, calendar, local preview progress, rewards, soundtrack player
- `adventure-data.js` — original Days 1–3 activity data for A1, A2, B1, B2, C1 and C2, extracted from the supplied project

## Deploy
Upload the contents of this folder to the connected GitHub repository and commit. Cloudflare will deploy the updated static assets.

## Notes
- The 15 participant homes are independent 2D buttons. Hover styling does not override their positioning transform.
- House windows start dark and light only after entering that home.
- The teacher's house opens a separate study interior with a dog and a cat.
- The calendar contains 19 days. Days 1–3 use the original six-level chapter text, questions, options, feedback and rewards from `src/lib/adventure-content.ts`. Days 4–19 are marked as coming soon rather than inventing the original learning content.
- Preview completion is stored locally in the browser with `localStorage`; it is not shared between devices or users.
- The soundtrack picker plays a user-selected audio file locally in the current browser session. The file is not uploaded to a server. Browsers may require a click before audio can play.
- This static preview does not implement participant accounts, admin permissions, server-side progress, multiplayer, or the original Supabase foundation. Teacher-house access is a visual preview only; role restrictions must be reconnected to the original authenticated app before public use.
