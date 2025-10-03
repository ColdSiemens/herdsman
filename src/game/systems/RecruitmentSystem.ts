import { FOLLOW_RADIUS, MAX_FOLLOWERS } from "../constants";
import { distanceBetween } from "../math";
import type { GameContext, GameSystem } from "../types";

export class RecruitmentSystem implements GameSystem {
  update(_dt: number, game: GameContext): void {
    if (game.followers.length >= MAX_FOLLOWERS) {
      return;
    }

    for (const animal of game.animals) {
      if (animal.isFollowing || animal.isDelivered) {
        continue;
      }

      const distance = distanceBetween(animal.position, game.hero.position);
      if (distance <= FOLLOW_RADIUS && game.followers.length < MAX_FOLLOWERS) {
        game.addFollower(animal);
      }
    }
  }
}
