import { Text, TextStyle } from "pixi.js";

export class Scoreboard extends Text {
  private value = 0;

  constructor() {
    super({
      text: "Score: 0",
      style: new TextStyle({
        fontFamily: "Inter, Arial, sans-serif",
        fontSize: 28,
        fontWeight: "bold",
        fill: 0xffffff,
        dropShadow: {
          blur: 4,
          alpha: 0.35,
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
