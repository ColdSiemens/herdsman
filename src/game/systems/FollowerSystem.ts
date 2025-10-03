import { Point } from "pixi.js";
import { FOLLOW_SLOTS, FOLLOW_SPEED } from "../constants";
import { clampPointMut, normalize, stepTowards } from "../math";
import type { GameContext, GameSystem } from "../types";

export class FollowerSystem implements GameSystem {
  private readonly fallbackSlot = { distance: 60, lateral: 24 };
  private readonly temp = new Point();
  private readonly target = new Point();
  private readonly forward = new Point();
  private readonly right = new Point();

  update(dt: number, game: GameContext): void {
    if (!game.followers.length) {
      return;
    }

    this.forward.copyFrom(game.hero.direction);
    normalize(this.forward);
    if (this.forward.x === 0 && this.forward.y === 0) {
      this.forward.set(1, 0);
    }

    this.right.set(-this.forward.y, this.forward.x);

    const speed = FOLLOW_SPEED * dt;

    game.followers.forEach((animal, index) => {
      const slot = FOLLOW_SLOTS[index] ?? {
        distance: this.fallbackSlot.distance + index * 20,
        lateral:
          index % 2 === 0
            ? this.fallbackSlot.lateral
            : -this.fallbackSlot.lateral,
      };

      const previousX = animal.position.x;
      const previousY = animal.position.y;

      this.target.set(
        game.hero.position.x -
          this.forward.x * slot.distance +
          this.right.x * slot.lateral,
        game.hero.position.y -
          this.forward.y * slot.distance +
          this.right.y * slot.lateral,
      );

      stepTowards(animal.position, this.target, speed, this.temp);
      animal.position.copyFrom(this.temp);
      clampPointMut(animal.position, game.playArea);

      animal.direction.set(
        animal.position.x - previousX,
        animal.position.y - previousY,
      );
      animal.updateMotion(animal.direction.x, animal.direction.y);
    });
  }
}
