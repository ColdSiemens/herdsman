import { AnimatedSprite, Container, Point, Texture } from "pixi.js";

export type HeroFacing = "down" | "up" | "right" | "left";
export type HeroState = "idle" | "walk";

export interface HeroAnimationDefinition {
  readonly frames: Texture[];
  readonly flipX?: boolean;
}

export interface HeroAnimationMap {
  readonly down: HeroAnimationDefinition;
  readonly up: HeroAnimationDefinition;
  readonly right: HeroAnimationDefinition;
  readonly left: HeroAnimationDefinition;
}

export interface HeroAnimationSet {
  readonly idle: HeroAnimationMap;
  readonly walk: HeroAnimationMap;
}

export class Hero extends Container {
  readonly radius: number;
  readonly target: Point;
  readonly direction: Point;

  private readonly sprite: AnimatedSprite;
  private animationSet?: HeroAnimationSet;
  private currentState: HeroState = "idle";
  private facing: HeroFacing = "down";
  private readonly baseScale = 2;

  constructor(radius: number) {
    super();
    this.radius = radius;
    this.target = new Point();
    this.direction = new Point(0, 1);

    const placeholder = Texture.WHITE;
    placeholder.source.style.scaleMode = "nearest";

    this.sprite = new AnimatedSprite([placeholder]);
    this.sprite.anchor.set(0.5, 0.85);
    this.sprite.animationSpeed = 0.08;
    this.sprite.autoUpdate = true;
    this.sprite.play();

    this.addChild(this.sprite);
  }

  setAnimationSet(set: HeroAnimationSet): void {
    this.animationSet = set;
    this.applyAnimation("idle", this.facing);
  }

  setTarget(target: Point): void {
    this.target.copyFrom(target);
  }

  updateAnimation(moving: boolean, direction: Point): void {
    if (!this.animationSet) {
      return;
    }

    const nextState: HeroState = moving ? "walk" : "idle";
    let nextFacing: HeroFacing = this.facing;

    const length = Math.hypot(direction.x, direction.y);
    if (length > 0.01) {
      if (Math.abs(direction.x) > Math.abs(direction.y)) {
        nextFacing = direction.x >= 0 ? "right" : "left";
      } else {
        nextFacing = direction.y >= 0 ? "down" : "up";
      }
    }

    const stateChanged = nextState !== this.currentState;
    const facingChanged = nextFacing !== this.facing;

    if (stateChanged || facingChanged) {
      this.applyAnimation(nextState, nextFacing);
    } else if (!this.sprite.playing) {
      this.sprite.play();
    }

    this.currentState = nextState;
    this.facing = nextFacing;
  }

  private applyAnimation(state: HeroState, facing: HeroFacing): void {
    if (!this.animationSet) {
      return;
    }

    const definition = this.animationSet[state][facing];
    this.sprite.textures = definition.frames;
    this.sprite.animationSpeed = state === "walk" ? 0.18 : 0.08;
    this.sprite.scale.set(
      this.baseScale * (definition.flipX ? -1 : 1),
      this.baseScale,
    );
    this.sprite.gotoAndPlay(0);
  }
}
