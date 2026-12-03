# Interactive animations for Learn articles

A Learn article (`content/learn/<slug>/index.mdx`) places an animation on its own line,
like `<RotaryEngine />`, with no import. The names available are in [`index.ts`](index.ts).

## How one is built

| File | What it holds |
| --- | --- |
| `site/src/lib/interactive/<name>.ts` | The scene: pure functions of time and options. Geometry, which phase is showing, and what to draw. No DOM, so it runs in tests and in node |
| `site/src/lib/interactive/<name>.test.ts` | Tests of the scene: the geometry is right, the phases come in the right order, the numbers add up. `npm test` runs them |
| `site/src/components/interactive/<Name>.astro` | The component: `<Interactive label="…">` around an inline `<svg>`, the controls, the caption and a `<script>` that draws the scene each frame |

Shared pieces (use them; don't edit them, other animations depend on them):

- [`Interactive.astro`](Interactive.astro) is the frame: the stage, then `slot="controls"`, then
  `slot="caption"`.
- [`lib/interactive/player.ts`](../../lib/interactive/player.ts) is the clock.
  `new Player(stage, (t) => draw(t))` gives play/pause/seek/speed. It starts paused for
  readers who prefer reduced motion, and pauses off screen and in hidden tabs.
- [`lib/interactive/svg.ts`](../../lib/interactive/svg.ts) has small helpers: `polar`, `rotate`,
  `pathOf`, `area`, `n` (rounding), `wrap`, `easeInOut`.
- **Colours** are the `--ix-*` tokens in `global.css`: line, metal, metal-2, metal-3, bg,
  intake, compress, burn, exhaust, energy, highlight, text. They switch with dark mode.
  Colour SVG through classes in the component's `<style>` (`.chamber.intake { fill: var(--ix-intake) }`),
  never with fixed hex values.
- **Control classes**:
  - `.interactive-controls` styles plain `<button>`s; use `aria-pressed` for toggles.
  - `<label>` wraps an `<input type="range">`.
  - `.interactive-readout` is for a live number.
  - `.interactive-legend` with `<span class="sw">` swatches is for a legend.
  - `.ix-label` is for SVG text.

## Rules

- **Correct first.** The animation teaches. Get the mechanism right: ratios, directions,
  timing. Prove it in the tests.
- **Original.** Draw it yourself from the engineering. Don't copy another site's animation or
  diagram.
- **Works on a phone.**
  - Most readers are 340–400 px wide. Keep the viewBox around 600×400 or smaller in aspect.
  - Text in the SVG must stay at least about 12 px on screen, so it must be big in viewBox
    units: at 600 wide on a 340 px screen, that's a font-size of about 22. Use few labels, and
    put the rest in the caption or legend.
  - Controls need to be at least 40 px tall (the shared styles do this).
- **Accessible.**
  - The `<svg>` has `role="img"` and a `<title>`.
  - An `aria-live="polite"` element announces phase changes in words, but only on a change,
    not every frame.
  - All controls work from the keyboard.
  - The article's text must explain everything the animation shows, for readers who can't
    see it.
- **Light.**
  - Update attributes on existing SVG elements each frame. Don't rebuild the SVG with innerHTML.
  - No libraries.
  - Support several instances on one page: find each root with
    `document.querySelectorAll("[data-ix=name]")`.
- **Controls.**
  - Always: play/pause, a way to step through slowly (step buttons or a scrub slider), and a
    speed control where it helps.
  - Optional: toggles such as labels on/off or modes.

## Seeing it without a browser

Have the scene module export a function that returns a whole SVG document for a time `t`,
with a `<style>` mapping your classes to concrete colours (the `--ix-*` light values). Then
render frames to PNG with sharp and look at them:

```sh
node --import tsx -e '
  import("./site/src/lib/interactive/rotary-engine.ts").then(async (m) => {
    const sharp = (await import("sharp")).default;
    for (const t of [0, 0.5, 1, 1.5]) await sharp(Buffer.from(m.previewSvg(t))).png().toFile(`/tmp/claude-1000/s/710435470543/scratchpad/frame-${t}.png`);
  });'
```

librsvg (inside sharp) supports `<style>` with class selectors, but not CSS variables. That's
why the preview inlines the colours.
