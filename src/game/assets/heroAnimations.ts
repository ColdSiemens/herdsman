import { Assets, Rectangle, Texture } from "pixi.js";
import type {
  HeroAnimationDefinition,
  HeroAnimationMap,
  HeroAnimationSet,
} from "../entities/Hero";

const FRAME_SIZE = 32;
const IDLE_FRAMES = 4;
const WALK_FRAMES = 6;

const HERO_IDLE_PATH = "/assets/sprites/Character/Idle.png";
const HERO_WALK_PATH = "/assets/sprites/Character/Walk.png";

const SCALE_MODE = "nearest" as const;

async function loadSheet(path: string): Promise<Texture> {
  const texture = await Assets.load<Texture>(path);
  texture.source.style.scaleMode = SCALE_MODE;
  texture.source.label = path;
  return texture;
}

function sliceRow(texture: Texture, row: number, frames: number): Texture[] {
  const textures: Texture[] = [];

  for (let index = 0; index < frames; index += 1) {
    const frame = new Rectangle(
      index * FRAME_SIZE,
      row * FRAME_SIZE,
      FRAME_SIZE,
      FRAME_SIZE,
    );

    const slice = new Texture({
      source: texture.source,
      frame,
    });
    slice.source.style.scaleMode = SCALE_MODE;
    textures.push(slice);
  }

  return textures;
}

function buildAnimationMap(
  sheet: Texture,
  frameCount: number,
  flipLeft: boolean,
): HeroAnimationMap {
  const downFrames = sliceRow(sheet, 0, frameCount);
  const upFrames = sliceRow(sheet, 1, frameCount);
  const rightFrames = sliceRow(sheet, 2, frameCount);

  const rightDefinition: HeroAnimationDefinition = {
    frames: rightFrames,
  };

  const leftDefinition: HeroAnimationDefinition = flipLeft
    ? { frames: rightFrames, flipX: true }
    : { frames: sliceRow(sheet, 3, frameCount) };

  return {
    down: { frames: downFrames },
    up: { frames: upFrames },
    right: rightDefinition,
    left: leftDefinition,
  };
}

export async function loadHeroAnimationSet(): Promise<HeroAnimationSet> {
  const [idleSheet, walkSheet] = await Promise.all([
    loadSheet(HERO_IDLE_PATH),
    loadSheet(HERO_WALK_PATH),
  ]);

  return {
    idle: buildAnimationMap(idleSheet, IDLE_FRAMES, true),
    walk: buildAnimationMap(walkSheet, WALK_FRAMES, true),
  };
}
