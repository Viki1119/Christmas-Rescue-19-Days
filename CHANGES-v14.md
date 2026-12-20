# Update v14 (code only — no images inside, your own images stay untouched)

Copy the `public` folder content over your repository (replace app.js, index.html, style.css).

1. Village: smoke and yellow window light only in occupied houses; empty houses have dark windows.
2. Enchanted world: 15 portal houses stand in an arc around a huge tree; a cactus stands there until the spell is broken.
3. Visual novel is full-screen with big characters (two on stage), the player answers inside the story ("Your turn", choices).
4. Room uses student-room.jpg; the first time, a letter peeks out of the stocking -> click -> letter -> fireplace portal -> novel chapter 1 -> Advent calendar.
5. Login stays until "Leave my house"; a click on your own house opens it without asking for the code ("My house" button in the top bar).
6. Calendar door = full-screen story chapter first, then the challenge. Challenge kinds rotate: quiz / listening (reads aloud) / writing (minimum words by level).
7. The cactus becomes the tree after the Dec 10 door (the 5th door). Change `TREE_WAKE_DAY` in app.js to move it.

Not changed: worker.js, wrangler.toml, migrations, database, image files and their names.
