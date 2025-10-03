import type { GameContext, GameSystem } from "../types";

export class DeliverySystem implements GameSystem {
  update(_dt: number, game: GameContext): void {
    if (!game.followers.length) {
      return;
    }

    const yard = game.playfield.yardBounds;
    for (let i = game.followers.length - 1; i >= 0; i -= 1) {
      const animal = game.followers[i];
      if (yard.contains(animal.position.x, animal.position.y)) {
        game.deliverFollower(animal);
      }
    }
  }
}
