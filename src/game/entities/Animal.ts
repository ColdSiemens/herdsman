import { AnimatedSprite, Container, Point, Texture } from "pixi.js";

export type AnimalFacing = "down" | "up" | "right" | "left";

export interface AnimalAnimationDefinition {
  readonly frames: Texture[];
  readonly flipX?: boolean;
}

export interface AnimalAnimationSet {
  readonly down: AnimalAnimationDefinition;
  readonly up: AnimalAnimationDefinition;
  readonly left: AnimalAnimationDefinition;
  readonly right: AnimalAnimationDefinition;
}

export class Animal extends Container {
  readonly radius: number;
  readonly patrolTarget = new Point();
  readonly direction = new Point(0, 1);
  readonly sprite: AnimatedSprite;

  isFollowing = false;
  isDelivered = false;
  patrolTimer = 0;

  private animationSet?: AnimalAnimationSet;
  private facing: AnimalFacing = "down";
  private readonly baseScale = 2;

  constructor(radius: number) {
    super();
    this.radius = radius;
    this.cursor = "pointer";

    const placeholder = Texture.WHITE;
    placeholder.source.style.scaleMode = "nearest";

    this.sprite = new AnimatedSprite([placeholder]);
    this.sprite.anchor.set(0.5, 0.85);
    this.sprite.autoUpdate = true;
    this.sprite.animationSpeed = 0.15;
    this.sprite.play();

    this.addChild(this.sprite);
  }

  setAnimationSet(set: AnimalAnimationSet): void {
    this.animationSet = set;
    this.applyFacing(this.facing);
    this.sprite.gotoAndStop(0);
  }

  setFollowing(flag: boolean): void {
    this.isFollowing = flag;
  }

  markDelivered(): void {
    this.isDelivered = true;
    this.isFollowing = false;
    this.sprite.gotoAndStop(0);
  }

  setPatrolTarget(target: Point, timer: number): void {
    this.patrolTarget.copyFrom(target);
    this.patrolTimer = timer;
  }

  updateMotion(dx: number, dy: number): void {
    if (!this.animationSet) {
      return;
    }

    const moving = Math.hypot(dx, dy) > 0.01;
    if (!moving) {
      if (this.sprite.playing) {
        this.sprite.gotoAndStop(this.sprite.currentFrame);
      }
      return;
    }

    let nextFacing: AnimalFacing = this.facing;
    if (Math.abs(dx) > Math.abs(dy)) {
      nextFacing = dx >= 0 ? "right" : "left";
    } else {
      nextFacing = dy >= 0 ? "down" : "up";
    }

    if (nextFacing !== this.facing) {
      this.applyFacing(nextFacing);
    } else if (!this.sprite.playing) {
      this.sprite.play();
    }
  }

  private applyFacing(facing: AnimalFacing): void {
    if (!this.animationSet) {
      return;
    }

    const definition = this.animationSet[facing];
    this.sprite.textures = definition.frames;
    this.sprite.animationSpeed = 0.18;
    this.sprite.scale.set(
      this.baseScale * (definition.flipX ? -1 : 1),
      this.baseScale,
    );
    this.sprite.gotoAndPlay(0);
    this.facing = facing;
  }
}
