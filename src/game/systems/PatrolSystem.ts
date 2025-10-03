import { Point } from "pixi.js";
import {
  PATROL_RETARGET_RANGE,
  PATROL_SPEED,
  PATROL_TARGET_RADIUS,
} from "../constants";
import {
  clampPointMut,
  distanceBetween,
  randomFloat,
  randomPointNear,
  stepTowards,
} from "../math";
import type { GameContext, GameSystem } from "../types";

export class PatrolSystem implements GameSystem {
  private readonly temp = new Point();

  update(dt: number, game: GameContext): void {
    for (const animal of game.animals) {
      if (animal.isFollowing || animal.isDelivered) {
        continue;
      }

      const previousX = animal.position.x;
      const previousY = animal.position.y;

      animal.patrolTimer -= dt;
      const remainingDistance = distanceBetween(
        animal.position,
        animal.patrolTarget,
      );
      if (remainingDistance <= 6 || animal.patrolTimer <= 0) {
        const nextTarget = randomPointNear(
          animal.position,
          PATROL_TARGET_RADIUS,
          game.playArea,
        );
        const timer = randomFloat(
          PATROL_RETARGET_RANGE.min,
          PATROL_RETARGET_RANGE.max,
        );
        animal.setPatrolTarget(nextTarget, timer);
      }

      stepTowards(
        animal.position,
        animal.patrolTarget,
        PATROL_SPEED * dt,
        this.temp,
      );
      animal.position.copyFrom(this.temp);
      clampPointMut(animal.position, game.playArea);

      animal.direction.set(
        animal.position.x - previousX,
        animal.position.y - previousY,
      );
      animal.updateMotion(animal.direction.x, animal.direction.y);
    }
  }
}
