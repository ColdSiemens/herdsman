import type { Application, Container, Rectangle } from "pixi.js";
import type { Animal } from "./entities/Animal";
import type { Hero } from "./entities/Hero";
import type { Playfield } from "./Playfield";
import type { Scoreboard } from "./Scoreboard";

export interface GameContext {
  readonly app: Application;
  readonly world: Container;
  readonly playfield: Playfield;
  readonly playArea: Rectangle;
  readonly hero: Hero;
  readonly scoreboard: Scoreboard;
  readonly animals: Animal[];
  readonly followers: Animal[];
  nextSpawnIn: number;

  spawnAnimal(): Animal;
  addFollower(animal: Animal): void;
  deliverFollower(animal: Animal): void;
  assignPatrolTarget(animal: Animal): void;
  scheduleNextSpawn(): void;
}

export interface GameSystem {
  update(dt: number, game: GameContext): void;
}
