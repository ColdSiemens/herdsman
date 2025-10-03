import { MAX_ANIMALS_ON_FIELD } from "../constants";
import type { GameContext, GameSystem } from "../types";

export class SpawnSystem implements GameSystem {
  update(dt: number, game: GameContext): void {
    if (game.animals.length >= MAX_ANIMALS_ON_FIELD) {
      return;
    }

    game.nextSpawnIn -= dt;
    if (game.nextSpawnIn <= 0) {
      game.spawnAnimal();
      game.scheduleNextSpawn();
    }
  }
}
