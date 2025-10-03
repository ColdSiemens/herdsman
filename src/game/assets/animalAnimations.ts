import { Assets, Rectangle, Texture } from "pixi.js";
import type {
  AnimalAnimationDefinition,
  AnimalAnimationSet,
} from "../entities/Animal";

const FRAME_SIZE = 32;
const FRAME_COUNT = 4;

const VARIANT_SHEETS = [
  {
    name: "femaleCowBrown",
    path: "/assets/sprites/Farm Animals/Female Cow Brown.png",
  },
  {
    name: "maleCowBrown",
    path: "/assets/sprites/Farm Animals/Male Cow Brown.png",
  },
];

const SCALE_MODE = "nearest" as const;

function sliceRow(sheet: Texture, row: number): Texture[] {
  const textures: Texture[] = [];

  for (let index = 0; index < FRAME_COUNT; index += 1) {
    const frame = new Rectangle(
      index * FRAME_SIZE,
      row * FRAME_SIZE,
      FRAME_SIZE,
      FRAME_SIZE,
    );

    const slice = new Texture({
      source: sheet.source,
      frame,
    });
    slice.source.style.scaleMode = SCALE_MODE;
    textures.push(slice);
  }

  return textures;
}

function buildVariant(sheet: Texture): AnimalAnimationSet {
  const leftFrames = sliceRow(sheet, 0);
  const downFrames = sliceRow(sheet, 1);
  const upFrames = sliceRow(sheet, 2);

  const leftDefinition: AnimalAnimationDefinition = { frames: leftFrames };
  const rightDefinition: AnimalAnimationDefinition = {
    frames: leftFrames,
    flipX: true,
  };

  return {
    left: leftDefinition,
    right: rightDefinition,
    down: { frames: downFrames },
    up: { frames: upFrames },
  };
}

export interface AnimalAnimationVariant {
  readonly name: string;
  readonly animations: AnimalAnimationSet;
}

export async function loadAnimalAnimationVariants(): Promise<
  AnimalAnimationVariant[]
> {
  const sheets = await Promise.all(
    VARIANT_SHEETS.map(async ({ name, path }) => {
      const texture = await Assets.load<Texture>(path);
      texture.source.style.scaleMode = SCALE_MODE;
      texture.source.label = path;
      return { name, sheet: texture };
    }),
  );

  return sheets.map(({ name, sheet }) => ({
    name,
    animations: buildVariant(sheet),
  }));
}
