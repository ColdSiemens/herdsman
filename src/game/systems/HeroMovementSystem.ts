import { HERO_SPEED } from "../constants";
import { clampPointMut, normalize } from "../math";
import type { GameContext, GameSystem } from "../types";

export class HeroMovementSystem implements GameSystem {
  private readonly stopThreshold = 1;

  update(dt: number, game: GameContext): void {
    const { hero, playArea } = game;
    const dx = hero.target.x - hero.position.x;
    const dy = hero.target.y - hero.position.y;
    const distance = Math.hypot(dx, dy);

    if (distance <= this.stopThreshold) {
      hero.updateAnimation(false, hero.direction);
      return;
    }

    const direction = hero.direction;
    direction.set(dx, dy);
    normalize(direction);

    const step = Math.min(HERO_SPEED * dt, distance);
    hero.position.set(
      hero.position.x + direction.x * step,
      hero.position.y + direction.y * step,
    );

    clampPointMut(hero.position, playArea);
    hero.updateAnimation(true, direction);
  }
}
