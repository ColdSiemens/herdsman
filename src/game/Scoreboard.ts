import { Text, TextStyle } from "pixi.js";

export class Scoreboard extends Text {
  private value = 0;

  constructor() {
    super({
      text: "Score: 0",
      style: new TextStyle({
        fontFamily: '"Press Start 2P", "Courier New", monospace',
        fontSize: 24,
        fontWeight: "bold",
        fill: 0xffffff,
        stroke: {
          color: 0x000000,
          width: 4,
        },
        dropShadow: {
          blur: 0,
          alpha: 0.5,
          distance: 5,
        },
      }),
    });

    this.anchor.set(0.5, 0);
  }

  reset(): void {
    this.value = 0;
    this.updateLabel();
  }

  add(points: number): void {
    this.value += points;
    this.updateLabel();
  }

  get score(): number {
    return this.value;
  }

  private updateLabel(): void {
    this.text = `Score: ${this.value}`;
  }
}
