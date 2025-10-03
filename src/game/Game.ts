import { Application, Container, Point, Rectangle } from "pixi.js";
import {
  ANIMAL_COLOR,
  ANIMAL_OUTLINE_COLOR,
  ANIMAL_RADIUS,
  FIELD_PADDING,
  HERO_COLOR,
  HERO_RADIUS,
  INITIAL_ANIMAL_RANGE,
  PATROL_RETARGET_RANGE,
  PATROL_TARGET_RADIUS,
  SPAWN_INTERVAL_RANGE,
} from "./constants";
import { Animal } from "./entities/Animal";
import { Hero } from "./entities/Hero";
import { Playfield } from "./Playfield";
import { Scoreboard } from "./Scoreboard";
import {
  clampPointMut,
  randomFloat,
  randomInt,
  randomPointInRect,
  randomPointNear,
} from "./math";
import type { GameContext, GameSystem } from "./types";
import { DeliverySystem } from "./systems/DeliverySystem";
import { FollowerSystem } from "./systems/FollowerSystem";
import { HeroMovementSystem } from "./systems/HeroMovementSystem";
import { PatrolSystem } from "./systems/PatrolSystem";
import { RecruitmentSystem } from "./systems/RecruitmentSystem";
import { SpawnSystem } from "./systems/SpawnSystem";

export class Game implements GameContext {
  readonly app: Application;
  readonly world: Container;
  readonly ui: Container;
  readonly playfield: Playfield;
  readonly hero: Hero;
  readonly scoreboard: Scoreboard;
  readonly animals: Animal[] = [];
  readonly followers: Animal[] = [];
  playArea: Rectangle = new Rectangle();
  nextSpawnIn = 0;

  private readonly systems: GameSystem[];
  private readonly pointerTarget = new Point();

  constructor(app: Application) {
    this.app = app;
    this.world = new Container();
    this.world.sortableChildren = true;
    this.ui = new Container();

    this.playfield = new Playfield();
    this.playfield.zIndex = 0;
    this.hero = new Hero(HERO_RADIUS, HERO_COLOR);
    this.hero.zIndex = 2;
    this.scoreboard = new Scoreboard();

    this.systems = [
      new SpawnSystem(),
      new HeroMovementSystem(),
      new PatrolSystem(),
      new RecruitmentSystem(),
      new FollowerSystem(),
      new DeliverySystem(),
    ];
  }

  async start(container: HTMLElement): Promise<void> {
    container.innerHTML = "";
    container.appendChild(this.app.canvas);

    this.app.stage.addChild(this.world, this.ui);
    this.world.addChild(this.playfield);
    this.world.addChild(this.hero);
    this.ui.addChild(this.scoreboard);
    this.scoreboard.reset();

    this.attachInteractions();
    this.handleResize();
    this.spawnInitialAnimals();
    this.scheduleNextSpawn();

    this.app.ticker.add((ticker) => this.update(ticker.deltaMS / 1000));
    window.addEventListener("resize", () => this.handleResize());
  }

  spawnAnimal(): Animal {
    const animal = new Animal(
      ANIMAL_RADIUS,
      ANIMAL_COLOR,
      ANIMAL_OUTLINE_COLOR,
    );
    animal.zIndex = 1;

    if (this.playArea.width <= 0 || this.playArea.height <= 0) {
      const defaultX = FIELD_PADDING;
      const defaultY = FIELD_PADDING;
      animal.position.set(defaultX, defaultY);
    } else {
      animal.position.copyFrom(randomPointInRect(this.playArea));
    }

    this.assignPatrolTarget(animal);
    this.animals.push(animal);
    this.world.addChild(animal);
    return animal;
  }

  addFollower(animal: Animal): void {
    if (animal.isFollowing) {
      return;
    }
    animal.setFollowing(true);
    this.followers.push(animal);
  }

  deliverFollowers(): number {
    if (!this.followers.length) {
      return 0;
    }

    const delivered = this.followers.splice(0, this.followers.length);
    delivered.forEach((animal) => {
      animal.markDelivered();
      this.world.removeChild(animal);
      const index = this.animals.indexOf(animal);
      if (index >= 0) {
        this.animals.splice(index, 1);
      }
    });

    const deliveredCount = delivered.length;
    if (deliveredCount > 0) {
      this.scoreboard.add(deliveredCount);
      for (let i = 0; i < deliveredCount; i += 1) {
        this.spawnAnimal();
      }
    }

    return deliveredCount;
  }

  assignPatrolTarget(animal: Animal): void {
    const target = randomPointNear(
      animal.position,
      PATROL_TARGET_RADIUS,
      this.playArea,
    );
    const timer = randomFloat(
      PATROL_RETARGET_RANGE.min,
      PATROL_RETARGET_RANGE.max,
    );
    animal.setPatrolTarget(target, timer);
  }

  scheduleNextSpawn(): void {
    this.nextSpawnIn = randomFloat(
      SPAWN_INTERVAL_RANGE.min,
      SPAWN_INTERVAL_RANGE.max,
    );
  }

  private spawnInitialAnimals(): void {
    const count = randomInt(INITIAL_ANIMAL_RANGE.min, INITIAL_ANIMAL_RANGE.max);
    for (let i = 0; i < count; i += 1) {
      this.spawnAnimal();
    }
  }

  private update(dt: number): void {
    this.systems.forEach((system) => system.update(dt, this));
  }

  private attachInteractions(): void {
    this.app.stage.eventMode = "static";
    this.app.stage.on("pointerdown", (event) => {
      this.pointerTarget.set(event.global.x, event.global.y);
      clampPointMut(this.pointerTarget, this.playArea);
      this.hero.setTarget(this.pointerTarget);
    });
  }

  private handleResize(): void {
    const { width, height } = this.app.screen;
    this.playArea = this.playfield.layout(width, height);
    this.app.stage.hitArea = new Rectangle(0, 0, width, height);

    clampPointMut(this.hero.position, this.playArea);
    clampPointMut(this.hero.target, this.playArea);

    for (const animal of this.animals) {
      clampPointMut(animal.position, this.playArea);
      clampPointMut(animal.patrolTarget, this.playArea);
    }

    this.scoreboard.position.set(width / 2, 24);

    // Center hero if positioned at origin (initial load)
    if (this.hero.position.x === 0 && this.hero.position.y === 0) {
      const centerX = this.playArea.x + this.playArea.width / 2;
      const centerY = this.playArea.y + this.playArea.height / 2;
      this.hero.position.set(centerX, centerY);
      this.pointerTarget.set(centerX, centerY);
      this.hero.setTarget(this.pointerTarget);
    }
  }
}
