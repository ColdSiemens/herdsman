# Herdsman

A PixiJS-powered top-down herding prototype where the player clicks to guide the shepherd, recruit wandering animals, and deliver them to the yard for points. The project demonstrates entity-based architecture, animated sprite handling, lightweight AI behaviours, and a small audio/UI layer suitable for rapid iteration.

[Live demo](https://herdsman-jet.vercel.app)

## Gameplay Highlights
- Responsive click-to-move hero with idle/walk animations that track facing.
- Procedurally spawned animals (multiple sprite variants) that patrol until recruited, then follow in formation and score on delivery.
- Auto-respawning herd with score tracking, delivery sound cues, and looping background music with a mute toggle.
- Field built from 16×16 tiles rendered at 4× scale for crisp pixel art, adaptive to window resizing.

## Project Structure
- `src/main.ts` – Vite entry point that bootstraps PixiJS and starts the game.
- `src/game/Game.ts` – Core coordinator: asset loading, scene composition, update loop, input handling, audio control.
- `src/game/entities/` – Renderable entities (`Hero`, `Animal`) encapsulating animation state and behaviour hooks.
- `src/game/systems/` – Game logic systems (movement, spawning, patrol, following, delivery) operating on the entity collections.
- `src/game/assets/` – Helpers that slice sprite sheets into directional animation sets and expose variants.
- `src/game/audio/AudioManager.ts` – Simple sound manager covering background music, SFX, and mute state.
- `src/game/ui/MuteButton.ts` – Pixi UI component for toggling audio; positioned in `Game.handleResize`.
- `src/game/Playfield.ts` – Tilemap rendering and yard layout; also hosts yard overlay highlighting the delivery zone.

## Development Notes
- Built with Vite + TypeScript targeting PixiJS 8; run `npm run dev` for local play, `npm run lint` and `npm run build` for verification and packaging.
- Systems pattern keeps state updates predictable (each system focuses on a single responsibility per frame).
- Asset scale modes are forced to `nearest` to retain crisp edges when upscaled.

## Art & Audio Credits
Textures and sprites downloaded from [Emanuelle Dev](https://emanuelledev.itch.io/farm-rpg)
Audio downloaded from [Pixabay](https://pixabay.com/music)
