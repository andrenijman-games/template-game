# Dots: the starter game

Click **Use this template**, create the repository in **andrenijman-games**, and name it what you want the address to be: a repository called `space-goats` goes live at `space-goats.andrenijman.com`.

Then change the game, fill in `game.yaml`, replace `screenshot.png`, and push.

```sh
npm install
npm run dev          # the game, at http://localhost:5173
npm run server:dev   # the server, only for online play
```

Open `http://localhost:5173/?room=TEST` in two tabs to try online play.

No online play? Delete `src/worker/`, `src/shared/`, `wrangler.dev.jsonc`, the `server` block in `game.yaml`, and the `server:dev` script, then shorten `typecheck` in `package.json` to `tsc --noEmit`.

The full guide is at [github.com/andrenijman-games](https://github.com/andrenijman-games).
