# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

Pirate-themed Flappy Bird game (Flappy Ship) using **Phaser 4.1.0** and **Capacitor 8.3.3** for iOS/Android wrapping. All game assets are procedurally generated at runtime — there are no image or audio files to load from disk.

## Commands

```bash
npm run dev      # Vite dev server with HMR (port 8080, strictPort)
npm run build    # Production build → dist/ (Terser, 2-pass, mangled)
```

Capacitor:
```bash
npm run build && npx cap sync   # Sync to native projects after any build
npx cap open ios                # Open in Xcode
npx cap open android            # Open in Android Studio
```

TypeScript type-check only (Vite handles bundling):
```bash
npx tsc --noEmit
```

## Architecture

```
src/
  main.ts                  ← Entry point; mounts canvas into #game-container
  game/
    main.ts                ← Creates Phaser.Game; scene order: Boot→Preloader→MainMenu→GameScene→GameOver
    constants.ts           ← GAME_WIDTH=390, GAME_HEIGHT=844
    scenes/
      Boot.ts              ← Trivially thin; immediately starts Preloader
      Preloader.ts         ← Generates ALL textures procedurally via graphics.generateTexture()
      MainMenu.ts          ← Title screen; parallax background; transitions to Game on tap/SPACE
      GameScene.ts         ← Core loop (see below)
      GameOver.ts          ← Score display; "PLAY AGAIN" → Game, "MENU" → MainMenu
    objects/
      Ship.ts              ← Physics.Arcade.Image wrapper; flap(), die(), update()
      Obstacle.ts          ← Top+bottom image pair; constants OBSTACLE_SPEED=-200, GAP_SIZE=260
    utils/
      ScoreManager.ts      ← localStorage high score (key: 'flappy-ship-highscore')
vite/
  config.dev.mjs           ← Dev config; Phaser chunked separately
  config.prod.mjs          ← Prod config; Terser minification; Phaser chunk
```

## Key Implementation Details

**All textures are procedurally generated in `Preloader.ts`** — no files in `public/images/` or `public/audio/`. Textures: `sky`, `stars`, `clouds`, `cliffs`, `ocean`, `ship`, `obstacle`, `particle`, `coin` (coin is generated but currently unused).

**GameScene flow:**
1. Ship idles with sine-wave bob; gravity disabled until first tap
2. First tap: gravity enabled, obstacle timer starts, exhaust particle emitter activates
3. Every 2s: `spawnObstacle()` creates an `Obstacle` at x=420; after 1600ms `delayedCall` score increments
4. Collision (overlap or out-of-bounds) → 650ms delay → `ScoreManager.saveHighScore()` → GameOver scene

**Physics values (actual, from source):**
- `gravity.y = 800`; `flap()` sets `velocityY = -420`; `maxVelocityY = 600`
- Obstacle: `velocityX = -200`, `GAP_SIZE = 260px`, `OBSTACLE_HEIGHT = 920px`
- Ship rotation: `velocity.y * 0.05`, clamped `[-30°, 60°]`
- Bounds collision: `ship.y > GAME_HEIGHT - 160` (ocean top) or `ship.y < -40`

**Parallax background** (4 TileSprite layers scrolled in `update()`):
- Stars, clouds (mid-distance), cliffs, ocean — each at a different `tilePositionX` increment speed

**GameOver tap handling:** After 800ms delay the whole scene becomes tappable; a bounds check on `menuBtn` distinguishes "MENU" taps from "PLAY AGAIN" taps.

## Build & Config Notes

- `dev-nolog` / `build-nolog` scripts are currently identical to `dev` / `build` in package.json
- `log.js` is a Phaser template telemetry script (pings `gryzor.co`) — not wired into any npm script
- `noUnusedLocals` and `noUnusedParameters` are enforced — remove unused vars before building
- `ios/` and `android/` folders are Capacitor-generated — do not hand-edit; `capacitor.config.ts` sets `webDir: "dist"`
