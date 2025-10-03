const BACKGROUND_PATH = "/assets/sounds/background-music.mp3";
const DELIVERY_PATH = "/assets/sounds/coin.mp3";

function waitForAudio(audio: HTMLAudioElement): Promise<void> {
  return new Promise((resolve) => {
    const onReady = (): void => {
      audio.removeEventListener("canplaythrough", onReady);
      resolve();
    };

    audio.addEventListener("canplaythrough", onReady);
    audio.load();

    setTimeout(() => {
      audio.removeEventListener("canplaythrough", onReady);
      resolve();
    }, 2_000);
  });
}

export class AudioManager {
  private readonly background = new Audio(BACKGROUND_PATH);
  private readonly delivery = new Audio(DELIVERY_PATH);
  private backgroundStarted = false;
  private muted = false;

  async init(): Promise<void> {
    this.background.loop = true;
    this.background.volume = 0.5;
    this.delivery.volume = 0.5;
    await Promise.all([
      waitForAudio(this.background),
      waitForAudio(this.delivery),
    ]);
    this.applyMute();
  }

  startBackground(): void {
    if (this.muted || this.backgroundStarted) {
      return;
    }

    this.backgroundStarted = true;
    void this.background.play().catch(() => {
      this.backgroundStarted = false;
    });
  }

  playDelivery(): void {
    if (this.muted) {
      return;
    }

    const effect = this.delivery.cloneNode(true) as HTMLAudioElement;
    effect.muted = this.muted;
    effect.volume = this.delivery.volume;
    void effect.play().catch(() => {
      /* ignore playback rejection */
    });
  }

  toggleMute(): boolean {
    this.setMuted(!this.muted);
    return this.muted;
  }

  setMuted(value: boolean): void {
    this.muted = value;
    this.applyMute();
  }

  isMuted(): boolean {
    return this.muted;
  }

  private applyMute(): void {
    this.background.muted = this.muted;
    this.delivery.muted = this.muted;

    if (this.muted) {
      this.background.pause();
    } else if (this.backgroundStarted) {
      void this.background.play().catch(() => {
        this.backgroundStarted = false;
      });
    }
  }
}
