# Rules for AI agents

This is a browser game for games.andrenijman.com. The repository's name is its address (`<name>.andrenijman.com`), and pushing to the default branch deploys it.

**Before you change anything, read the full guide:** https://raw.githubusercontent.com/andrenijman-games/.github/main/AGENTS.md

Do the whole job yourself; the person you work for may not code. In short:

1. `git pull` first.
2. Before pushing, play the game in a real browser and run the deploy's checks (`try.mjs`, in the guide).
3. After pushing, follow the commit's status until it is live, waiting for Andre's approval, or failed. If it failed, read the log and fix it. Only say it's live once you have opened the address and seen the new version.
4. Never commit keys or passwords: everything here is public.
5. Never force-push, work around approval, remove a check to make it pass, or push to someone else's game without their agreement.
6. Add no deploy workflow or hosting config. `game.yaml` is all there is.
7. Keep this file and `CLAUDE.md`. A game without `AGENTS.md` doesn't go live.

## This game

Update this part as the game changes.

- `src/main.ts`, `src/style.css`, `index.html`: what players see
- `src/shared/protocol.ts`: messages and limits used by both sides, with tests beside it
- `src/worker/index.ts`: the server, with one `Room` per online room
- `npm run dev` runs the game, `npm run server:dev` the server, `npm run check` the type checks and tests
- Still the starter? Replace the game, the name and page title, everything in `game.yaml`, `screenshot.png` and the README. The README says what to delete if there's no online play.
