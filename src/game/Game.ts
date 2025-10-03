import {
  Application,
  Assets,
  Container,
  Point,
  Rectangle,
  Texture,
} from "pixi.js";
import {
  ANIMAL_RADIUS,
  FIELD_PADDING,
  SAFE_ZONE_PADDING,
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
import { AudioManager } from "./audio/AudioManager";
import { MuteButton } from "./ui/MuteButton";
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
import {
  loadAnimalAnimationVariants,
  type AnimalAnimationVariant,
} from "./assets/animalAnimations";
import { loadHeroAnimationSet } from "./assets/heroAnimations";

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
  private readonly audio = new AudioManager();
  private readonly muteButton = new MuteButton();
  private animalVariants: AnimalAnimationVariant[] = [];
  private resizeTimeout?: number;

  constructor(app: Application) {
    this.app = app;
    this.world = new Container();
    this.world.sortableChildren = true;
    this.ui = new Container();

    this.playfield = new Playfield();
    this.playfield.zIndex = 0;
    this.hero = new Hero(HERO_RADIUS);
    this.hero.zIndex = 2;
    this.scoreboard = new Scoreboard();
    this.muteButton.zIndex = 3;
    this.muteButton.on("pointertap", () => {
      this.audio.startBackground();
      const muted = this.audio.toggleMute();
      this.muteButton.setMuted(muted);
    });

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
    this.ui.addChild(this.muteButton);
    this.scoreboard.reset();

    await this.loadAssets();
    await this.audio.init();
    this.muteButton.setMuted(this.audio.isMuted());

    this.attachInteractions();
    this.handleResize();
    this.spawnInitialAnimals();
    this.scheduleNextSpawn();

    this.app.ticker.add((ticker) => this.update(ticker.deltaMS / 1000));
    window.addEventListener("resize", () => this.debouncedResize());
  }

  private async loadAssets(): Promise<void> {
    const [heroAnimations, animalVariants, tileset] = await Promise.all([
      loadHeroAnimationSet(),
      loadAnimalAnimationVariants(),
      Assets.load<Texture>("/assets/sprites/Tileset/Tileset Spring.png"),
    ]);

    this.animalVariants = animalVariants;

    const textureSize = 16;
    const displayScale = 4;
    const tileSize = textureSize * displayScale;
    const maxCols = Math.floor(tileset.width / textureSize);
    const maxRows = Math.floor(tileset.height / textureSize);

    const tileAt = (col: number, row: number): Texture => {
      if (col >= maxCols || row >= maxRows) {
        throw new Error(`Tile coordinate (${col}, ${row}) out of bounds`);
      }

      const x = tileset.width - (col + 1) * textureSize;
      const y = tileset.height - (row + 1) * textureSize;

      const texture = new Texture({
        source: tileset.source,
        frame: new Rectangle(x, y, textureSize, textureSize),
      });
      texture.source.style.scaleMode = "nearest";
      return texture;
    };

    const toYardRow = (row: number): number => row + 4;

    this.playfield.setTileTextures(
      {
        size: tileSize,
        center: tileAt(2, 1),
        top: tileAt(1, 3),
        bottom: tileAt(2, 0),
        left: tileAt(3, 2),
        right: tileAt(0, 1),
        topLeft: tileAt(3, 3),
        topRight: tileAt(0, 3),
        bottomLeft: tileAt(3, 0),
        bottomRight: tileAt(0, 0),
      },
      {
        size: tileSize,
        center: tileAt(2, toYardRow(1)),
        top: tileAt(1, toYardRow(3)),
        bottom: tileAt(2, toYardRow(0)),
        left: tileAt(3, toYardRow(2)),
        right: tileAt(0, toYardRow(1)),
        topLeft: tileAt(3, toYardRow(3)),
        topRight: tileAt(0, toYardRow(3)),
        bottomLeft: tileAt(3, toYardRow(0)),
        bottomRight: tileAt(0, toYardRow(0)),
      },
    );

    this.hero.setAnimationSet(heroAnimations);
  }

  spawnAnimal(): Animal {
    const animal = new Animal(ANIMAL_RADIUS);
    const variant = this.animalVariants.length
      ? this.animalVariants[randomInt(0, this.animalVariants.length - 1)]
      : undefined;
    if (variant) {
      animal.setAnimationSet(variant.animations);
      animal.updateMotion(0, 0);
    }
    animal.zIndex = 1;

    if (this.playArea.width <= 0 || this.playArea.height <= 0) {
      const defaultX = FIELD_PADDING + SAFE_ZONE_PADDING;
      const defaultY = FIELD_PADDING + SAFE_ZONE_PADDING;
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

  deliverFollower(animal: Animal): void {
    const followerIndex = this.followers.indexOf(animal);
    if (followerIndex < 0) {
      return;
    }

    this.followers.splice(followerIndex, 1);
    animal.markDelivered();
    this.world.removeChild(animal);

    const poolIndex = this.animals.indexOf(animal);
    if (poolIndex >= 0) {
      this.animals.splice(poolIndex, 1);
    }

    this.scoreboard.add(1);
    this.spawnAnimal();
    this.audio.playDelivery();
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
      this.audio.startBackground();
      this.pointerTarget.set(event.global.x, event.global.y);
      clampPointMut(this.pointerTarget, this.playArea);
      this.hero.setTarget(this.pointerTarget);
    });
  }

  private debouncedResize(): void {
    if (this.resizeTimeout) {
      clearTimeout(this.resizeTimeout);
    }
    this.resizeTimeout = window.setTimeout(() => {
      this.handleResize();
      this.resizeTimeout = undefined;
    }, 16); // ~60fps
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

    this.scoreboard.position.set(width / 2, 12);
    this.muteButton.position.set(
      width - this.muteButton.width - FIELD_PADDING,
      FIELD_PADDING,
    );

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
