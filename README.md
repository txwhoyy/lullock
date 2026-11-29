# Lullock — the bedtime puzzle that dims you to sleep

[![License: MIT](https://img.shields.io/github/license/txwhoyy/lullock)](https://github.com/txwhoyy/lullock/blob/main/LICENSE)
[![Repo size](https://img.shields.io/github/repo-size/txwhoyy/lullock)](https://github.com/txwhoyy/lullock)
[![Last commit](https://img.shields.io/github/last-commit/txwhoyy/lullock)](https://github.com/txwhoyy/lullock/commits/main)

A complete, original bedtime puzzle that plays offline in a desktop browser from its own files. One session, one slow rotating puzzle: turn three night pieces — a crescent moon, a star, a comet — until each settles into its faint outline. With every piece that comes home the scene grows darker and the music grows quieter, until the session closes on a short breathing cue: three slow breaths, four seconds in and six seconds out, then goodnight.

No score, no timer, no fail state, no fast action. The whole point is a calm wind-down for an adult who plays to switch off.

Play it free on [make.fun](https://make.fun) — referral code `g586rfkm`.

## How a session goes

1. **Evening, bright.** Tap anywhere to begin. A crescent moon turns slowly in a starry sky; drag it, or nudge it with the arrow keys, until it lines up with its dashed outline and settles with a soft chime.
2. **The night deepens.** Each settled piece dims the scene a step and quiets the music a step — smoothly, never in a jump. A star and a comet follow the moon home.
3. **Breathe.** When all three pieces rest, the screen fades to its darkest and a soft circle swells and settles with the words *breathe in… breathe out…*, three slow breaths, then *goodnight — sleep well*. Press `R` to begin another night.

## Controls

| Input | Does |
|---|---|
| Drag the piece (mouse) | Turn it toward your pointer |
| `←` / `→` | Nudge the piece a little |
| `M` | Mute / unmute the music |
| `R` | Begin again (after the breathing cue) |

The music is a soft synthesized pad (WebAudio, no sound files) that starts on your first tap or key press and fades as the night dims.

## Run it

```sh
# any static server; e.g. from the repo root:
cd game && python3 -m http.server 8080
# then open http://localhost:8080
```

No install, no network requests, no build step — just `game/index.html` and vanilla Canvas 2D.

Screenshots are staged from the same code (`?shot=start|mid|late|breath` opens the app at the bright opening, one piece settled, two pieces settled and dimmed, or the closing breathing cue) — every pixel is a real render of this game.

## Files

- `game/index.html` — the page; `game/src/main.js` — session phases, loop, input
- `game/src/puzzle.js` — the slow rotating pieces, dragging, settling
- `game/src/sky.js` — the night sky: stars, drifting clouds, moon-glow
- `game/src/dim.js` — the smooth dimming and quieting curves
- `game/src/sound.js` — the synthesized lullaby pad and settle chime (WebAudio)
- `game/src/breath.js` — the closing breathing cue
- `screenshots/` — 4 real renders: opening, mid-session, dimmed late session, breathing cue
- `main.ts` — hands the game, screenshots and dossier in (`vendor/makefun-game.ts`)
