import { Container, Graphics, Rectangle, Sprite, Texture } from "pixi.js";
import {
  FIELD_COLOR,
  FIELD_PADDING,
  SAFE_ZONE_PADDING,
  YARD_COLOR,
} from "./constants";

interface TileTextures {
  size: number;
  center: Texture;
  top: Texture;
  bottom: Texture;
  left: Texture;
  right: Texture;
  topLeft: Texture;
  topRight: Texture;
  bottomLeft: Texture;
  bottomRight: Texture;
}

export class Playfield extends Container {
  readonly background: Container;
  private readonly backgroundFill: Graphics;
  private readonly tileLayer: Container;
  private readonly yardTileLayer: Container;
  readonly yard: Graphics;
  yardBounds: Rectangle = new Rectangle();

  private fieldTileTextures?: TileTextures;
  private yardTileTextures?: TileTextures;
  private playAreaRect: Rectangle = new Rectangle();

  constructor() {
    super();
    this.sortableChildren = true;

    this.background = new Container();
    this.background.zIndex = 0;
    this.addChild(this.background);

    this.backgroundFill = new Graphics();
    this.background.addChild(this.backgroundFill);

    this.tileLayer = new Container();
    this.tileLayer.zIndex = 0;
    this.addChild(this.tileLayer);

    this.yardTileLayer = new Container();
    this.yardTileLayer.zIndex = 1;
    this.addChild(this.yardTileLayer);

    this.yard = new Graphics();
    this.yard.zIndex = 2;
    this.addChild(this.yard);
  }

  setTileTextures(field: TileTextures, yard: TileTextures): void {
    this.fieldTileTextures = field;
    this.yardTileTextures = yard;
    this.rebuildTiles();
  }

  layout(width: number, height: number): Rectangle {
    this.backgroundFill.clear();
    this.backgroundFill.rect(0, 0, width, height).fill(FIELD_COLOR);

    const availablePlayWidth = Math.max(0, width - FIELD_PADDING * 2);
    const availablePlayHeight = Math.max(0, height - FIELD_PADDING * 2);
    const quantizePlay = (value: number): number => {
      if (value < 128) return value;
      return Math.max(128, Math.floor(value / 64) * 64);
    };
    const playWidth = quantizePlay(availablePlayWidth);
    const playHeight = quantizePlay(availablePlayHeight);
    this.playAreaRect = new Rectangle(
      FIELD_PADDING,
      FIELD_PADDING,
      playWidth,
      playHeight,
    );

    const baseYardWidth = Math.min(260, width * 0.22);
    const baseYardHeight = Math.min(200, height * 0.2);
    const quantize64 = (value: number): number =>
      Math.max(128, Math.floor(value / 64) * 64);
    const yardWidth = quantize64(baseYardWidth);
    const yardHeight = quantize64(baseYardHeight);
    const yardX = playWidth + FIELD_PADDING - yardWidth - SAFE_ZONE_PADDING;
    const yardY = playHeight + FIELD_PADDING - yardHeight - SAFE_ZONE_PADDING;

    this.yard.clear();
    this.yard
      .roundRect(0, 0, yardWidth, yardHeight, 0)
      .fill({ color: YARD_COLOR, alpha: 0 });
    this.yard.position.set(yardX, yardY);

    this.yardBounds = new Rectangle(yardX, yardY, yardWidth, yardHeight);

    this.tileLayer.position.set(this.playAreaRect.x, this.playAreaRect.y);
    this.rebuildTiles();

    return this.playAreaRect.clone();
  }

  private rebuildTiles(): void {
    const destroyChildren = (layer: Container): void => {
      const removed = layer.removeChildren();
      removed.forEach((child) => child.destroy());
    };

    destroyChildren(this.tileLayer);
    destroyChildren(this.yardTileLayer);

    this.buildTileGrid(
      this.tileLayer,
      this.playAreaRect,
      this.fieldTileTextures,
    );

    const yardRect = new Rectangle(
      0,
      0,
      this.yardBounds.width,
      this.yardBounds.height,
    );
    this.yardTileLayer.position.set(this.yardBounds.x, this.yardBounds.y);
    this.buildTileGrid(this.yardTileLayer, yardRect, this.yardTileTextures);
  }

  private buildTileGrid(
    layer: Container,
    area: Rectangle,
    textures?: TileTextures,
  ): void {
    if (!textures || area.width <= 0 || area.height <= 0) {
      return;
    }

    const { size } = textures;
    const cols = Math.ceil(area.width / size);
    const rows = Math.ceil(area.height / size);

    for (let row = 0; row < rows; row += 1) {
      for (let col = 0; col < cols; col += 1) {
        const atLeft = col === 0;
        const atRight = col === cols - 1;
        const atTop = row === 0;
        const atBottom = row === rows - 1;

        let texture = textures.center;

        if (atTop && atLeft) {
          texture = textures.topLeft;
        } else if (atTop && atRight) {
          texture = textures.topRight;
        } else if (atBottom && atLeft) {
          texture = textures.bottomLeft;
        } else if (atBottom && atRight) {
          texture = textures.bottomRight;
        } else if (atTop) {
          texture = textures.top;
        } else if (atBottom) {
          texture = textures.bottom;
        } else if (atLeft) {
          texture = textures.left;
        } else if (atRight) {
          texture = textures.right;
        }

        const sprite = new Sprite(texture);
        const tileWidth = Math.min(size, area.width - col * size);
        const tileHeight = Math.min(size, area.height - row * size);

        sprite.anchor.set(0);
        sprite.position.set(col * size, row * size);
        sprite.width = tileWidth;
        sprite.height = tileHeight;

        layer.addChild(sprite);
      }
    }
  }
}
