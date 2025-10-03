import { Application } from "pixi.js";
import { Game } from "./game/Game";

async function bootstrap(): Promise<void> {
  const app = new Application();
  await app.init({
    backgroundAlpha: 0,
    resizeTo: window,
    antialias: true,
  });

  const container = document.getElementById("pixi-container");
  if (!container) {
    throw new Error("Missing #pixi-container element");
  }

  const game = new Game(app);
  await game.start(container);
}

void bootstrap();
