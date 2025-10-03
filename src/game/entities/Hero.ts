import { Graphics, Point } from "pixi.js";

export class Hero extends Graphics {
  readonly radius: number;
  readonly target: Point;
  readonly direction: Point;

  constructor(radius: number, color: number) {
    super();
    this.radius = radius;
    this.target = new Point();
    this.direction = new Point(1, 0);
    this.rebuild(color);
  }

  rebuild(color: number): void {
    this.clear();
    this.circle(0, 0, this.radius).fill(color);
  }

  setTarget(target: Point): void {
    this.target.copyFrom(target);
  }
}
