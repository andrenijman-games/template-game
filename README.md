# Dots: the game template

A starting point for a game on games.andrenijman.com. It is a small game
(move a dot with the arrow keys, alone or in an online room) that already does
everything the platform expects:

- `game.yaml` describes the game: its name, card, credit, how to build it,
  and its relay. The platform reads it on every push.
- `.github/workflows/game.yml` calls the organisation's shared workflow, which
  runs your checks, builds the site and publishes it to GitHub Pages once
  `publish: true`.
- `src/worker/` is an optional relay (a Cloudflare Worker with one Durable
  Object per room). The platform deploys it for you. You never need a
  Cloudflare account.

The whole guide is in the organisation's
[CONTRIBUTING.md](https://github.com/andrenijman-games/.github/blob/main/CONTRIBUTING.md).

## Start

```sh
npm install
npm run dev          # the game, at http://localhost:5173
npm run relay:dev    # the relay, at ws://localhost:8787 (only for online play)
```

Open `http://localhost:5173/?room=TEST` in two tabs to play online locally.

## Make it yours

1. Rename it: `name`, `description`, `meta`, `label` and `author` in
   `game.yaml`, and `name` in `package.json`.
2. Replace `.github/game-card.png` with a 1000×525 (or 2000×1050) screenshot
   of your game, and update `alt` to describe it.
3. No online play? Delete `src/worker/`, `src/shared/`, `wrangler.dev.jsonc`,
   the `relay:dev` script, the `relay` block in `game.yaml` and the second half
   of the `typecheck` script.
4. Any engine works. The platform only needs `build.command` to leave a static
   site in `build.output`.

## Checks

`npm run check` type-checks the game and the relay and runs the tests. The
shared workflow runs the same command on every push and pull request.
