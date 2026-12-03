/**
 * Click-to-enlarge for photos (browser code). A `<button class="zoom" data-zoom="<large url>">`
 * wrapping an `<img>` opens a full-screen viewer:
 * - The photo shows at once at the size already loaded, then the large version replaces it.
 * - Tapping the photo, or "Zoom in", shows it at full size to pan by scrolling or dragging.
 *   Pinch-zoom works too.
 * - Esc, Close, or a tap beside the photo closes the viewer.
 * The caption repeats the photo's credit and license from its figure.
 */
let viewer: HTMLDialogElement | undefined;
let opener: HTMLButtonElement | undefined;

function build(): HTMLDialogElement {
  const d = document.createElement("dialog");
  d.className = "photo-zoom no-print";
  d.setAttribute("aria-label", "Photo viewer");
  d.innerHTML = `
    <div class="photo-zoom-stage"><img alt="" /></div>
    <div class="photo-zoom-bar">
      <p class="photo-zoom-caption"></p>
      <div class="photo-zoom-actions">
        <span class="photo-zoom-status" aria-live="polite"></span>
        <button type="button" class="photo-zoom-toggle" aria-pressed="false">Zoom in</button>
        <button type="button" class="photo-zoom-close">Close</button>
      </div>
    </div>`;
  document.body.append(d);
  const stage = d.querySelector<HTMLElement>(".photo-zoom-stage")!;
  const img = stage.querySelector("img")!;
  const toggle = d.querySelector<HTMLButtonElement>(".photo-zoom-toggle")!;

  /** Full size (at least twice the fitted size), keeping the point under the pointer in place. */
  const setZoom = (on: boolean, at?: { clientX: number; clientY: number }) => {
    const r = img.getBoundingClientRect();
    const s = stage.getBoundingClientRect();
    const fx = at ? (at.clientX - r.left) / r.width : 0.5;
    const fy = at ? (at.clientY - r.top) / r.height : 0.5;
    d.classList.toggle("zoomed", on);
    toggle.setAttribute("aria-pressed", String(on));
    toggle.textContent = on ? "Zoom out" : "Zoom in";
    if (!on) {
      img.style.width = "";
      return;
    }
    const w = Math.max(img.naturalWidth, r.width * 2);
    img.style.width = `${w}px`;
    const h = w * (r.height / r.width);
    stage.scrollLeft = fx * w - (at ? at.clientX - s.left : s.width / 2);
    stage.scrollTop = fy * h - (at ? at.clientY - s.top : s.height / 2);
  };

  // Drag to pan with a mouse (touch screens scroll natively). A drag isn't a click.
  let drag: { x: number; y: number; left: number; top: number; moved: boolean } | undefined;
  img.addEventListener("pointerdown", (e) => {
    if (e.pointerType !== "mouse" || !d.classList.contains("zoomed")) return;
    drag = { x: e.clientX, y: e.clientY, left: stage.scrollLeft, top: stage.scrollTop, moved: false };
    img.setPointerCapture(e.pointerId);
    e.preventDefault();
  });
  img.addEventListener("pointermove", (e) => {
    if (!drag) return;
    const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
    if (Math.abs(dx) + Math.abs(dy) > 4) drag.moved = true;
    stage.scrollLeft = drag.left - dx;
    stage.scrollTop = drag.top - dy;
  });
  img.addEventListener("pointerup", () => setTimeout(() => (drag = undefined)));
  img.addEventListener("click", (e) => {
    if (drag?.moved) return;
    setZoom(!d.classList.contains("zoomed"), e);
  });
  toggle.addEventListener("click", () => setZoom(!d.classList.contains("zoomed")));
  d.querySelector(".photo-zoom-close")!.addEventListener("click", () => d.close());
  stage.addEventListener("click", (e) => {
    if (e.target === stage) d.close();
  });
  d.addEventListener("close", () => {
    setZoom(false);
    opener?.focus();
  });
  return d;
}

function open(button: HTMLButtonElement) {
  const thumb = button.querySelector("img");
  const large = button.dataset.zoom;
  if (!large) return;
  const d = (viewer ??= build());
  opener = button;
  const img = d.querySelector<HTMLImageElement>(".photo-zoom-stage img")!;
  d.classList.remove("zoomed");
  img.style.width = "";
  img.referrerPolicy = "no-referrer";
  img.alt = thumb?.alt ?? "";
  img.src = thumb?.currentSrc || thumb?.src || large;
  // The large version can take a few seconds: Commons makes each size the first time it's asked for.
  const status = d.querySelector(".photo-zoom-status")!;
  status.textContent = img.src === new URL(large, location.href).href ? "" : "Loading full size…";
  const full = new Image();
  full.referrerPolicy = "no-referrer";
  full.onload = () => {
    if (opener !== button) return;
    img.src = full.src;
    status.textContent = "";
  };
  full.onerror = () => {
    if (opener === button) status.textContent = "";
  };
  full.src = large;

  const caption = d.querySelector(".photo-zoom-caption")!;
  caption.replaceChildren();
  if (img.alt) caption.append(img.alt);
  const credit = button.closest("figure")?.querySelector(".credit");
  if (credit) caption.append(img.alt ? " · " : "", credit.cloneNode(true));
  d.showModal();
}

/** Lets every `button.zoom` on the page open the viewer. Safe to call more than once. */
export function enablePhotoZoom() {
  if (document.documentElement.dataset.photoZoom) return;
  document.documentElement.dataset.photoZoom = "on";
  document.addEventListener("click", (e) => {
    const button = (e.target as Element | null)?.closest<HTMLButtonElement>("button.zoom[data-zoom]");
    if (button) open(button);
  });
}
