import { Assets, Container, Sprite, Texture } from "pixi.js";

const BUTTON_SIZE = 64;

export class MuteButton extends Container {
  private readonly icon: Sprite;
  private muted = false;
  private muteTexture?: Texture;
  private volumeTexture?: Texture;

  constructor() {
    super();

    this.icon = new Sprite();
    this.icon.anchor.set(0.5);
    this.icon.position.set(BUTTON_SIZE, 0);
    this.icon.width = BUTTON_SIZE;
    this.icon.height = BUTTON_SIZE;
    this.addChild(this.icon);

    this.eventMode = "static";
    this.cursor = "pointer";

    this.loadTextures();
  }

  private async loadTextures(): Promise<void> {
    try {
      const [muteTexture, volumeTexture] = await Promise.all([
        Assets.load<Texture>("/assets/icons/mute-icon.png"),
        Assets.load<Texture>("/assets/icons/volume-icon.png"),
      ]);

      this.muteTexture = muteTexture;
      this.volumeTexture = volumeTexture;

      this.updateIcon();
    } catch (error) {
      console.error("Failed to load mute button textures:", error);
    }
  }

  setMuted(value: boolean): void {
    if (this.muted === value) {
      return;
    }
    this.muted = value;
    this.updateIcon();
  }

  isMuted(): boolean {
    return this.muted;
  }

  private updateIcon(): void {
    if (!this.muteTexture || !this.volumeTexture) {
      return;
    }

    this.icon.texture = this.muted ? this.muteTexture : this.volumeTexture;
  }
}
