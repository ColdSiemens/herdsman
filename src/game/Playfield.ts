import { Container, Graphics, Rectangle } from "pixi.js";
import { FIELD_COLOR, FIELD_PADDING, YARD_COLOR } from "./constants";

export class Playfield extends Container {
  readonly background: Graphics;
  readonly yard: Graphics;
  yardBounds: Rectangle = new Rectangle();

  constructor() {
    super();
    this.sortableChildren = true;

    this.background = new Graphics();
    this.background.zIndex = 0;
    this.addChild(this.background);

    this.yard = new Graphics();
    this.yard.zIndex = 1;
    this.addChild(this.yard);
  }

  layout(width: number, height: number): Rectangle {
    this.background.clear();
    this.background.rect(0, 0, width, height).fill(FIELD_COLOR);

    const yardWidth = Math.max(180, Math.min(260, width * 0.22));
    const yardHeight = Math.max(120, Math.min(200, height * 0.2));
    const yardX = width - yardWidth - FIELD_PADDING;
    const yardY = height - yardHeight - FIELD_PADDING;

    this.yard.clear();
    this.yard
      .roundRect(0, 0, yardWidth, yardHeight, 18)
      .fill({ color: YARD_COLOR, alpha: 0.9 });
    this.yard.position.set(yardX, yardY);

    this.yardBounds = new Rectangle(yardX, yardY, yardWidth, yardHeight);

    return new Rectangle(
      FIELD_PADDING,
      FIELD_PADDING,
      Math.max(0, width - FIELD_PADDING * 2),
      Math.max(0, height - FIELD_PADDING * 2),
    );
  }
}
