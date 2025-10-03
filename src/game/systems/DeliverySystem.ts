import { circleIntersectsRect } from "../math";
import type { GameContext, GameSystem } from "../types";

export class DeliverySystem implements GameSystem {
  update(_dt: number, game: GameContext): void {
    if (!game.followers.length) {
      return;
    }

    const heroInYard = circleIntersectsRect(
      game.hero.position,
      game.hero.radius,
      game.playfield.yardBounds,
    );

    if (heroInYard) {
      game.deliverFollowers();
    }
  }
}
