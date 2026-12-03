/**
 * The clock behind an interactive animation: play, pause, speed, and good manners.
 * Starts paused for readers who prefer reduced motion, pauses while the animation is off
 * screen or the tab is hidden, and never runs two frames at once.
 *
 *   const player = new Player(stage, (t) => draw(scene(t)));
 *   playButton.onclick = () => player.toggle();
 *
 * `t` is in seconds of animation time (speed already applied), so a scene can be drawn as a
 * pure function of time, and stepping is just player.seek(player.time + dt).
 */
export class Player {
  time = 0;
  speed = 1;
  playing = false;
  private last = 0;
  private frame = 0;
  private visible = true;
  private listeners = new Set<(playing: boolean) => void>();

  constructor(
    private readonly stage: Element,
    private readonly draw: (t: number) => void,
    { autoplay = true } = {},
  ) {
    const reduce = typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (typeof IntersectionObserver === "function") {
      new IntersectionObserver(([e]) => {
        this.visible = e.isIntersecting;
        this.schedule();
      }).observe(stage);
    }
    document.addEventListener("visibilitychange", () => this.schedule());
    this.draw(this.time);
    if (autoplay && !reduce) this.play();
  }

  play() {
    this.playing = true;
    this.schedule();
    this.emit();
  }
  pause() {
    this.playing = false;
    cancelAnimationFrame(this.frame);
    this.frame = 0;
    this.emit();
  }
  toggle() {
    if (this.playing) this.pause();
    else this.play();
  }
  /** Jump to a time (seconds) and draw it, playing or not. */
  seek(t: number) {
    this.time = t;
    this.draw(t);
  }
  onChange(f: (playing: boolean) => void) {
    this.listeners.add(f);
    f(this.playing);
  }

  private emit() {
    for (const f of this.listeners) f(this.playing);
  }
  private schedule() {
    const run = this.playing && this.visible && document.visibilityState !== "hidden";
    if (run && !this.frame) {
      this.last = performance.now();
      this.frame = requestAnimationFrame(this.tick);
    } else if (!run && this.frame) {
      cancelAnimationFrame(this.frame);
      this.frame = 0;
    }
  }
  private tick = (now: number) => {
    // This frame has fired. The draw may pause the player (at the end of a step, say), or
    // pause and play again, which schedules a frame of its own.
    this.frame = 0;
    const dt = Math.min(0.1, (now - this.last) / 1000); // no jumps after a stall
    this.last = now;
    this.time += dt * this.speed;
    this.draw(this.time);
    if (!this.frame && this.playing && this.visible && document.visibilityState !== "hidden")
      this.frame = requestAnimationFrame(this.tick);
  };
}
