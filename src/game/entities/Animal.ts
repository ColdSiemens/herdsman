import { Graphics, Point } from "pixi.js";

export class Animal extends Graphics {
  readonly radius: number;
  isFollowing = false;
  isDelivered = false;
  readonly patrolTarget = new Point();
  patrolTimer = 0;

  constructor(radius: number, fillColor: number, outlineColor: number) {
    super();
    this.radius = radius;
    this.rebuild(fillColor, outlineColor);
    this.cursor = "pointer";
  }

  rebuild(fillColor: number, outlineColor: number): void {
    this.clear();
    this.circle(0, 0, this.radius)
      .fill(fillColor)
      .stroke({ color: outlineColor, width: 2 });
  }

  setFollowing(flag: boolean): void {
    this.isFollowing = flag;
  }

  markDelivered(): void {
    this.isDelivered = true;
    this.isFollowing = false;
  }

  setPatrolTarget(target: Point, timer: number): void {
    this.patrolTarget.copyFrom(target);
    this.patrolTimer = timer;
  }
}
