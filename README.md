# Featherbreak: The Last Course

[![make.fun bounty](https://make.fun/badge/turkey-run-game-01.svg)](https://make.fun/bounty/turkey-run-game-01)
[![make.fun rank](https://make.fun/badge/turkey-run-game-01/duclucky/featherbreak-20261127-141016-r01/rank.svg)](https://make.fun/bounty/turkey-run-game-01)
[![make.fun reward](https://make.fun/badge/turkey-run-game-01/duclucky/featherbreak-20261127-141016-r01/reward.svg)](https://make.fun/bounty/turkey-run-game-01)

Thanksgiving dinner just ran out the door. Play the turkey in a one-room kitchen-to-orchard escape. Collect the **Hearth**, **Pantry**, and **Orchard** seals in any order, then reach the gate on the east side before the 75-second supper bell.

## Play locally

Serve **game/** as the root of any static HTTP server. For example, with Python available:

```sh
python -m http.server 8080 --bind 127.0.0.1 --directory game
```

Open **http://127.0.0.1:8080/** in a desktop browser. The game uses local ES modules; open it via HTTP rather than double-clicking the file. It needs no installation, build step, sign-in, or internet connection.

| Action | Keyboard | Mouse |
| --- | --- | --- |
| Move | WASD or arrow keys | Click a destination or drag to change it |
| Scurry | Space | Right-click to dash toward that point |
| Pause / resume | Escape or P | Pause or Resume button |
| Mute | Tab to Sound, then Enter | Sound button |

You have three feathers. The farmer runs around furniture and starts cutting off your path as pressure rises. Dashed warning rings and wedges are safe until they fill or sweep; wait them out or Scurry through a tight spot. Scurry gives brief protection and takes **2.7 s** to recharge. A hit gives you time to recover. Each seal is worth **300 points**; escape adds **100 per feather** and a bonus for time left. Use **Run again** to retry the route. The game pauses if the window loses focus.

## Artwork and implementation

The dusk orchard, cast-iron kitchen, turkey fan and denim-clad farmer are all original Canvas2D drawings. The scene's static farm illustration is cached, while the actors and hazard telegraphs are rendered from the same state the pure simulation uses for collision. The sound cues are synthesized locally with Web Audio after a gesture. No external assets, fonts, libraries or services are loaded by the game.

## Produce the judging output

Use Node.js **22.18 or later**. Set `MAKEFUN_OUTPUT_DIR` to a new or empty directory outside this repository, or leave it unset to use the harness default `/output`. Run `node main.ts` to copy the static game and native screenshots and produce `dossier.json`. The hand-in uses the unchanged official make.fun game SDK in `vendor/`.

Original project work is released under the [MIT license](LICENSE).
