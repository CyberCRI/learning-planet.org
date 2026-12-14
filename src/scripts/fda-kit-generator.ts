/**
 * Festival de l'Apprendre organisers' kit: the profile-photo ring and the event visual
 * (square 1200x1200 or portrait 1080x1350).
 * Everything runs in the browser on <canvas>. The chosen photo is read with createImageBitmap and kept in
 * memory: it is never uploaded, never sent in a request, never stored. No network request.
 *
 * RING GEOMETRY, in fractions of the avatar diameter D. Same numbers as scripts/build-kit-ring.mjs,
 * which draws the static overlay file. The ring code below is a copy of src/scripts/kit-generator.ts and
 * must stay in step with it and with scripts/build-kit-ring.mjs.
 *   ring   0.08 thick, five 72-degree segments, hard stops, clockwise from 12 o'clock
 *          (green, blue, lilac, coral, yellow). Outer edge = D. Inner radius 0.42.
 *   gap    0.02 of paper (radius 0.40 to 0.42)
 *   photo  circle of diameter 0.80 (radius 0.40)
 *   icon   festival disc, diameter 0.26, plus a 0.02 paper outline (outer radius 0.15),
 *          centred 0.35 from the centre at 45 degrees below horizontal, right side:
 *          the outline touches the circle D from inside.
 *
 * EVENT VISUAL. u = width / 1200 scales every size. Margins 7% of the width. The colour is the chosen
 * festival's (lilac with the general logo).
 *   background  paper, a five-colour bar on the top edge. Top right, with no photo: a tint disc (30% colour)
 *               with a thin ink circle around it (radius x 1.14) and a small solid satellite disc on the
 *               circle's lower left. With a photo: the ringed photo (diameter 0.34 of the width, 0.4 in
 *               portrait), its outer edge on the right and top margins, on a tint disc (radius 0.62 D)
 *   top left    the logo (the general one or a city's), narrower beside the photo
 *   bottom      footer: "8e edition . janvier 2027" on the left, the theme on the right (it shrinks, or is left out, to fit)
 *   above it    meta block: ink hairline, date and time (upper case, one line) with a short colour bar under it,
 *               place (2 lines at most), "Organise par ..." (2 lines at most)
 *   middle      the event title, upper case, bottom-aligned on the meta block: the largest size at which it
 *               takes 4 lines at most and stays under the logo and the circle
 * Every text field is optional except the title; an empty field is left out. While all four fields are empty
 * the preview shows grey placeholders. Typed text keeps French punctuation attached to its word (no-break space).
 */

// Makes the file a module, so its names do not collide with those of kit-generator.ts.
export {};

const PAPER = '#fbfaf7';
const INK = '#0b2b33';
const INK_SOFT = '#3f5a60';
const GHOST = '#cfc9b8'; // placeholder text
const SEG = ['#00dba7', '#6cd5ff', '#d6a2ff', '#ff9473', '#ffcc00'];
const DISPLAY = '"Archivo Narrow", "Arial Narrow", sans-serif';
const BODY = 'Roboto, Arial, sans-serif';
const MAX_WORKING = 2000;
const TAU = Math.PI * 2;
const NBSP = String.fromCharCode(160);

type Photo = { canvas: HTMLCanvasElement; w: number; h: number };
type View = { zoom: number; x: number; y: number };
type Fest = { city: string; colour: string; logo: string; ratio: number };
type Data = {
  festivals: Record<string, Fest>;
  generic: { city: string; colour: string; logo: string; ratio: number };
  icon: string;
  text: {
    organisedBy: string;
    edition: { num: string; sup: string; rest: string };
    theme: string;
    placeholder: { title: string; when: string; place: string };
  };
};
type Block = { h: number; gap: number; draw: (y: number) => void };

/** Trim, collapse spaces, and keep French punctuation attached to its word. */
const tidy = (s: string) => s.trim().replace(/\s+/g, ' ').replace(/ ([:;!?»])/g, NBSP + '$1').replace(/« /g, '«' + NBSP);

const setFont = (ctx: CanvasRenderingContext2D, weight: number, px: number, family: string) => (ctx.font = `${weight} ${px}px ${family}`);

const trackedWidth = (ctx: CanvasRenderingContext2D, text: string, track: number) =>
  Array.from(text).reduce((w, ch) => w + ctx.measureText(ch).width + track, 0) - track;
const drawTracked = (ctx: CanvasRenderingContext2D, text: string, x: number, y: number, track: number) => {
  let cx = x;
  for (const ch of Array.from(text)) {
    ctx.fillText(ch, cx, y);
    cx += ctx.measureText(ch).width + track;
  }
};

/** Greedy wrap on spaces; a word wider than the box is split by characters. A no-break space never breaks a line. */
const wrap = (ctx: CanvasRenderingContext2D, text: string, maxW: number): string[] => {
  const lines: string[] = [];
  let line = '';
  const push = (w: string) => {
    const t = line ? `${line} ${w}` : w;
    if (ctx.measureText(t).width <= maxW) return (line = t);
    if (line) lines.push(line);
    line = '';
    if (ctx.measureText(w).width <= maxW) return (line = w);
    for (const ch of Array.from(w)) {
      if (ctx.measureText(line + ch).width > maxW && line) {
        lines.push(line);
        line = '';
      }
      line += ch;
    }
  };
  text.split(/[ \t\n]+/).filter(Boolean).forEach(push);
  if (line) lines.push(line);
  return lines;
};
const ellipsize = (ctx: CanvasRenderingContext2D, text: string, maxW: number) => {
  let t = text.replace(/[\s.,;:–-]+$/, '');
  while (t && ctx.measureText(`${t}…`).width > maxW) t = t.slice(0, -1).replace(/[\s.,;:–-]+$/, '');
  return `${t}…`;
};
/** At most `max` lines; if the text is longer, the last line ends with an ellipsis. */
const clampLines = (ctx: CanvasRenderingContext2D, text: string, maxW: number, max: number) => {
  const lines = wrap(ctx, text, maxW);
  if (lines.length <= max) return lines;
  const rest = lines.slice(max - 1).join(' ');
  return [...lines.slice(0, max - 1), ellipsize(ctx, rest, maxW)];
};

const save = (canvas: HTMLCanvasElement, name: string) =>
  canvas.toBlob((blob) => {
    if (!blob) return;
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = name;
    document.body.appendChild(a);
    a.click();
    a.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 4000);
  }, 'image/png');

const root = document.querySelector<HTMLElement>('[data-fk]');
if (root) init(root);

function init(root: HTMLElement) {
  const $ = <T extends HTMLElement>(sel: string) => root.querySelector<T>(sel)!;
  const data = JSON.parse(document.getElementById('fk-data')?.textContent ?? '{}') as Data;

  /* ------------------------------------------------------------ state and elements */
  let slug = '';
  let format: 'square' | 'portrait' = 'square';
  const canvas = $<HTMLCanvasElement>('[data-fk-canvas]');
  const download = $<HTMLButtonElement>('[data-fk-download]');
  const hint = $<HTMLElement>('[data-fk-hint]');
  const titleInput = $<HTMLInputElement>('[data-fk-title]');
  const whenInput = $<HTMLInputElement>('[data-fk-when]');
  const placeInput = $<HTMLInputElement>('[data-fk-place]');
  const orgInput = $<HTMLInputElement>('[data-fk-org]');
  const datesLine = $<HTMLElement>('[data-fk-dates]');
  const datesValue = $<HTMLElement>('[data-fk-dates-value]');
  const cityBtns = Array.from(root.querySelectorAll<HTMLButtonElement>('[data-fk-festival] [data-slug]'));
  const formatBtns = Array.from(root.querySelectorAll<HTMLButtonElement>('[data-fmt]'));
  const previewAlt = canvas.getAttribute('aria-label') ?? '';

  /* ------------------------------------------------------------ ring: state and elements */
  let photo: Photo | null = null;
  const view: View = { zoom: 1, x: 0, y: 0 };
  const icon = new Image();
  const ringCanvas = $<HTMLCanvasElement>('[data-ring-canvas]');
  const smallProfile = $<HTMLCanvasElement>('[data-ring-small="96"]');
  const smallFeed = $<HTMLCanvasElement>('[data-ring-small="48"]');
  const fileInput = $<HTMLInputElement>('[data-ring-file]');
  const fileLabel = $<HTMLElement>('[data-ring-file-label]');
  const zoomInput = $<HTMLInputElement>('[data-ring-zoom]');
  const zoomOut = $<HTMLOutputElement>('[data-ring-zoom-out]');
  const resetBtn = $<HTMLButtonElement>('[data-ring-reset]');
  const ringDownload = $<HTMLButtonElement>('[data-ring-download]');
  const status = $<HTMLElement>('[data-gen-status]');

  const say = (msg: string) => {
    status.textContent = '';
    window.setTimeout(() => (status.textContent = msg), 30);
  };

  /* ------------------------------------------------------------ ring drawing */
  const clampView = (p: Photo, v: View) => {
    const s = (1 / Math.min(p.w, p.h)) * v.zoom; // photo circle diameter = 1 unit
    const maxX = Math.max(0, (p.w * s - 1) / 2);
    const maxY = Math.max(0, (p.h * s - 1) / 2);
    v.x = Math.min(maxX, Math.max(-maxX, v.x));
    v.y = Math.min(maxY, Math.max(-maxY, v.y));
  };

  /** Draw the photo so that it covers the circle of diameter `pd` centred on (cx, cy). */
  const drawPhoto = (ctx: CanvasRenderingContext2D, cx: number, cy: number, pd: number) => {
    if (!photo) return;
    const s = (pd / Math.min(photo.w, photo.h)) * view.zoom;
    const dw = photo.w * s;
    const dh = photo.h * s;
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(photo.canvas, cx - dw / 2 + view.x * pd, cy - dh / 2 + view.y * pd, dw, dh);
  };

  const drawSilhouette = (ctx: CanvasRenderingContext2D, cx: number, cy: number, D: number) => {
    ctx.fillStyle = '#efeadc';
    ctx.fillRect(cx - D / 2, cy - D / 2, D, D);
    ctx.fillStyle = '#cdc6b2';
    ctx.beginPath();
    ctx.arc(cx, cy - 0.07 * D, 0.115 * D, 0, TAU);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(cx, cy + 0.37 * D, 0.27 * D, 0.26 * D, 0, 0, TAU);
    ctx.fill();
  };

  /** The ringed avatar: segments, paper gap, photo (or stand-in), icon disc. Does not paint the corners. */
  const drawRing = (ctx: CanvasRenderingContext2D, cx: number, cy: number, D: number) => {
    const r = D / 2;
    // Each colour covers its start angle up to 360 degrees and the next one paints over it,
    // so every seam is one edge between two colours and no paper shows through.
    SEG.forEach((c, i) => {
      ctx.fillStyle = c;
      ctx.beginPath();
      if (i === 0) {
        ctx.arc(cx, cy, r, 0, TAU);
      } else {
        ctx.moveTo(cx, cy);
        ctx.arc(cx, cy, r, -Math.PI / 2 + (i * TAU) / 5, (3 * Math.PI) / 2);
      }
      ctx.closePath();
      ctx.fill();
    });
    ctx.fillStyle = PAPER;
    ctx.beginPath();
    ctx.arc(cx, cy, 0.42 * D, 0, TAU);
    ctx.fill();

    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, 0.4 * D, 0, TAU);
    ctx.clip();
    if (photo) drawPhoto(ctx, cx, cy, 0.8 * D);
    else drawSilhouette(ctx, cx, cy, 0.8 * D);
    ctx.restore();

    if (icon.complete && icon.naturalWidth) {
      const ix = cx + 0.35 * D * Math.SQRT1_2;
      const iy = cy + 0.35 * D * Math.SQRT1_2;
      ctx.fillStyle = PAPER;
      ctx.beginPath();
      ctx.arc(ix, iy, 0.15 * D, 0, TAU);
      ctx.fill();
      ctx.drawImage(icon, ix - 0.13 * D, iy - 0.13 * D, 0.26 * D, 0.26 * D);
    }
  };

  const paintAvatar = (canvas: HTMLCanvasElement) => {
    const ctx = canvas.getContext('2d')!;
    ctx.fillStyle = PAPER;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    drawRing(ctx, canvas.width / 2, canvas.height / 2, canvas.width);
  };

  const drawRingPreviews = () => {
    [ringCanvas, smallProfile, smallFeed].forEach(paintAvatar);
  };

  /* ------------------------------------------------------------ photo loading */
  const readFile = async (file: File): Promise<Photo> => {
    let src: ImageBitmap | HTMLImageElement;
    try {
      src = await createImageBitmap(file, { imageOrientation: 'from-image' });
    } catch {
      src = await new Promise<HTMLImageElement>((resolve, reject) => {
        const url = URL.createObjectURL(file);
        const img = new Image();
        img.onload = () => {
          URL.revokeObjectURL(url);
          resolve(img);
        };
        img.onerror = () => {
          URL.revokeObjectURL(url);
          reject(new Error('decode'));
        };
        img.src = url;
      });
    }
    const w0 = 'naturalWidth' in src ? src.naturalWidth : src.width;
    const h0 = 'naturalHeight' in src ? src.naturalHeight : src.height;
    const k = Math.min(1, MAX_WORKING / Math.max(w0, h0));
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(w0 * k));
    canvas.height = Math.max(1, Math.round(h0 * k));
    const ctx = canvas.getContext('2d')!;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(src, 0, 0, canvas.width, canvas.height);
    if ('close' in src) src.close();
    return { canvas, w: canvas.width, h: canvas.height };
  };

  const setControls = () => {
    const has = !!photo;
    zoomInput.disabled = !has;
    resetBtn.disabled = !has;
    ringDownload.disabled = !has;
    ringCanvas.classList.toggle('is-active', has);
    fileLabel.firstChild!.textContent = has ? (fileLabel.dataset.change ?? '') : (fileLabel.dataset.choose ?? '');
    zoomInput.value = String(view.zoom);
    zoomOut.textContent = `${view.zoom.toFixed(1)}×`;
  };

  const loadFile = async (file: File | undefined) => {
    if (!file) return;
    if (!file.type.startsWith('image/')) return say(root.dataset.notImage ?? '');
    try {
      photo = await readFile(file);
    } catch {
      return say(root.dataset.notImage ?? '');
    }
    view.zoom = 1;
    view.x = 0;
    view.y = 0;
    setControls();
    redraw();
    say(root.dataset.loaded ?? '');
  };

  /* ------------------------------------------------------------ ring interaction */
  fileInput.addEventListener('change', () => {
    void loadFile(fileInput.files?.[0]);
    fileInput.value = '';
  });
  const dropZone = ringCanvas.parentElement!;
  ['dragenter', 'dragover'].forEach((t) =>
    dropZone.addEventListener(t, (e) => {
      e.preventDefault();
      dropZone.classList.add('is-drop');
    }),
  );
  ['dragleave', 'drop'].forEach((t) => dropZone.addEventListener(t, () => dropZone.classList.remove('is-drop')));
  dropZone.addEventListener('drop', (e) => {
    e.preventDefault();
    void loadFile((e as DragEvent).dataTransfer?.files?.[0]);
  });

  const move = (dx: number, dy: number) => {
    if (!photo) return;
    view.x += dx;
    view.y += dy;
    clampView(photo, view);
    redraw();
  };
  let drag: { id: number; x: number; y: number } | null = null;
  ringCanvas.addEventListener('pointerdown', (e) => {
    if (!photo) return;
    drag = { id: e.pointerId, x: e.clientX, y: e.clientY };
    ringCanvas.setPointerCapture(e.pointerId);
    ringCanvas.classList.add('is-dragging');
  });
  ringCanvas.addEventListener('pointermove', (e) => {
    if (!drag || drag.id !== e.pointerId) return;
    const pd = 0.8 * ringCanvas.getBoundingClientRect().width; // photo circle, in CSS pixels
    move((e.clientX - drag.x) / pd, (e.clientY - drag.y) / pd);
    drag.x = e.clientX;
    drag.y = e.clientY;
  });
  const endDrag = (e: PointerEvent) => {
    if (drag && drag.id === e.pointerId) drag = null;
    ringCanvas.classList.remove('is-dragging');
  };
  ringCanvas.addEventListener('pointerup', endDrag);
  ringCanvas.addEventListener('pointercancel', endDrag);
  ringCanvas.addEventListener('keydown', (e) => {
    const step = e.shiftKey ? 0.1 : 0.02;
    const d: Record<string, [number, number]> = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] };
    if (!d[e.key] || !photo) return;
    e.preventDefault();
    move(d[e.key][0], d[e.key][1]);
  });
  zoomInput.addEventListener('input', () => {
    if (!photo) return;
    view.zoom = Number(zoomInput.value);
    zoomOut.textContent = `${view.zoom.toFixed(1)}×`;
    clampView(photo, view);
    redraw();
  });
  resetBtn.addEventListener('click', () => {
    view.zoom = 1;
    view.x = 0;
    view.y = 0;
    setControls();
    redraw();
  });
  ringDownload.addEventListener('click', () => {
    if (!photo) return;
    const c = document.createElement('canvas');
    c.width = c.height = 1000;
    paintAvatar(c);
    save(c, 'festival-de-lapprendre-2027-photo-de-profil.png');
  });

  /* ------------------------------------------------------------ logos */
  const logos: Record<string, HTMLImageElement> = {};
  const loaded = (img: HTMLImageElement | undefined) => !!img && img.complete && img.naturalWidth > 0;
  const addLogo = (key: string, src: string) => {
    const img = new Image();
    img.onload = () => sync();
    img.src = src;
    logos[key] = img;
  };
  Object.entries(data.festivals).forEach(([key, f]) => addLogo(key, f.logo));
  addLogo('', data.generic.logo);
  icon.onload = redraw;
  icon.src = data.icon;

  /* ------------------------------------------------------------ the visual */
  const drawCard = () => {
    const W = format === 'square' ? 1200 : 1080;
    const H = format === 'square' ? 1200 : 1350;
    if (canvas.width !== W || canvas.height !== H) {
      canvas.width = W;
      canvas.height = H;
    }
    const ctx = canvas.getContext('2d')!;
    const u = W / 1200;
    const m = 0.07 * W;
    const cw = W - 2 * m;
    const fest = data.festivals[slug] ?? data.generic;
    const colour = fest.colour;
    const T = data.text;
    ctx.textBaseline = 'alphabetic';
    ctx.textAlign = 'left';

    const typed = { title: tidy(titleInput.value), when: tidy(whenInput.value), place: tidy(placeInput.value), org: tidy(orgInput.value) };
    const pristine = !typed.title && !typed.when && !typed.place && !typed.org;
    const title = pristine ? T.placeholder.title : typed.title;
    const when = pristine ? T.placeholder.when : typed.when;
    const place = pristine ? T.placeholder.place : typed.place;
    const org = typed.org;
    const textColour = pristine ? GHOST : INK;

    // 1. paper
    ctx.fillStyle = PAPER;
    ctx.fillRect(0, 0, W, H);

    // 2-4. no photo: tint disc, outline circle, satellite. With a photo: one tint disc behind the ring.
    const hasPhoto = !!photo;
    const D = (format === 'square' ? 0.34 : 0.4) * W;
    const pcx = W - m - D / 2;
    const pcy = m + D / 2;
    const dx = 0.93 * W;
    const dy = 0.09 * W;
    const r = 0.234 * W;
    ctx.fillStyle = colour;
    if (hasPhoto) {
      ctx.globalAlpha = 0.3;
      ctx.beginPath();
      ctx.arc(pcx, pcy, 0.62 * D, 0, TAU);
      ctx.fill();
      ctx.globalAlpha = 1;
    } else {
      ctx.globalAlpha = 0.3;
      ctx.beginPath();
      ctx.arc(dx, dy, r, 0, TAU);
      ctx.fill();
      ctx.globalAlpha = 1;
      ctx.strokeStyle = INK;
      ctx.lineWidth = Math.max(1, 2 * u);
      ctx.beginPath();
      ctx.arc(dx, dy, 1.14 * r, 0, TAU);
      ctx.stroke();
      ctx.fillStyle = colour;
      ctx.beginPath();
      ctx.arc(dx - 0.77 * r, dy + 0.77 * r, 0.17 * r, 0, TAU);
      ctx.fill();
    }

    // 5. five-colour hard-stop bar on the top edge
    const bh = Math.round(14 * u);
    SEG.forEach((c, i) => {
      ctx.fillStyle = c;
      ctx.fillRect(Math.round((i * W) / 5), 0, Math.round(((i + 1) * W) / 5) - Math.round((i * W) / 5), bh);
    });

    // ringed photo
    if (hasPhoto) drawRing(ctx, pcx, pcy, D);

    // 6. logo, top left, narrower beside the photo
    const lw = Math.min((format === 'square' ? 0.44 : 0.52) * W, hasPhoto ? W - 2 * m - D - 0.05 * W : Infinity);
    const lh = lw * fest.ratio;
    const logo = logos[data.festivals[slug] ? slug : ''];
    if (loaded(logo)) {
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(logo, m - 0.024 * lw, m, lw, lh);
    }
    const heroBottom = m + lh;

    // 7. footer: measured now, drawn last
    const footerPx = 21 * u;
    const footerBase = H - m;
    const footerTop = footerBase - footerPx * 0.72;
    const track = 0.14 * footerPx;
    const supPx = 0.7 * footerPx;
    const num = T.edition.num.toLocaleUpperCase('fr');
    const sup = T.edition.sup.toLocaleLowerCase('fr');
    const rest = T.edition.rest.toLocaleUpperCase('fr');
    setFont(ctx, 600, footerPx, DISPLAY);
    const numW = trackedWidth(ctx, num, track) + track;
    const spaceW = ctx.measureText(' ').width + track;
    const restW = trackedWidth(ctx, rest, track);
    setFont(ctx, 600, supPx, DISPLAY);
    const supW = ctx.measureText(sup).width + track;
    const leftW = numW + supW + spaceW + restW;
    let themePx = 19 * u;
    setFont(ctx, 400, themePx, BODY);
    while (ctx.measureText(T.theme).width > cw - leftW - 0.04 * W && themePx > 15 * u) setFont(ctx, 400, (themePx -= 1), BODY);
    const themeFits = ctx.measureText(T.theme).width <= cw - leftW - 0.04 * W;
    const drawFooter = () => {
      ctx.fillStyle = INK;
      setFont(ctx, 600, footerPx, DISPLAY);
      drawTracked(ctx, num, m, footerBase, track);
      setFont(ctx, 600, supPx, DISPLAY);
      ctx.fillText(sup, m + numW, footerBase - 0.32 * footerPx);
      setFont(ctx, 600, footerPx, DISPLAY);
      drawTracked(ctx, rest, m + numW + supW + spaceW, footerBase, track);
      if (themeFits) {
        setFont(ctx, 400, themePx, BODY);
        ctx.fillStyle = INK_SOFT;
        ctx.textAlign = 'right';
        ctx.fillText(T.theme, W - m, footerBase);
        ctx.textAlign = 'left';
      }
    };

    // 8. meta block: measured first, then drawn with its bottom edge above the footer
    const rule = Math.max(1, Math.round(2 * u));
    const afterRule = 0.032 * W;
    const items: Block[] = [];
    /** `gap` is the space above the item; the first item sits `afterRule` under the hairline. */
    const add = (gap: number, h: number, draw: (y: number) => void) => items.push({ h, gap: items.length ? gap : afterRule, draw });

    if (when) {
      let px = 0.044 * W;
      const text = when.toLocaleUpperCase('fr');
      setFont(ctx, 600, px, DISPLAY);
      while (trackedWidth(ctx, text, 0.03 * px) > cw && px > 0.03 * W) setFont(ctx, 600, (px -= 1), DISPLAY);
      let shown = text;
      while (shown.length > 1 && trackedWidth(ctx, shown, 0.03 * px) > cw) shown = `${shown.slice(0, -2).trimEnd()}…`;
      const barGap = 0.02 * W;
      const barH = Math.round(0.007 * W);
      add(0, 0.72 * px + barGap + barH, (y) => {
        setFont(ctx, 600, px, DISPLAY);
        ctx.fillStyle = textColour;
        drawTracked(ctx, shown, m, y + 0.72 * px, 0.03 * px);
        ctx.fillStyle = colour;
        ctx.fillRect(m, y + 0.72 * px + barGap, 0.06 * W, barH);
      });
    }
    if (place) {
      const px = 0.03 * W;
      setFont(ctx, 500, px, BODY);
      const lines = clampLines(ctx, place, cw, 2);
      const lineH = 1.3 * px;
      add(0.03 * W, 0.72 * px + (lines.length - 1) * lineH, (y) => {
        setFont(ctx, 500, px, BODY);
        ctx.fillStyle = textColour;
        lines.forEach((l, i) => ctx.fillText(l, m, y + 0.72 * px + i * lineH));
      });
    }
    if (org) {
      const px = 0.025 * W;
      setFont(ctx, 400, px, BODY);
      const lines = clampLines(ctx, `${T.organisedBy} ${org}`, cw, 2);
      const lineH = 1.3 * px;
      add(0.018 * W, 0.72 * px + (lines.length - 1) * lineH, (y) => {
        setFont(ctx, 400, px, BODY);
        ctx.fillStyle = INK_SOFT;
        lines.forEach((l, i) => ctx.fillText(l, m, y + 0.72 * px + i * lineH));
      });
    }
    const hasMeta = items.length > 0;
    const metaH = rule + items.reduce((s, b) => s + b.gap + b.h, 0);
    const metaTop = footerTop - 0.055 * W - metaH;
    const drawMeta = () => {
      ctx.fillStyle = INK;
      ctx.fillRect(m, metaTop, cw, rule);
      let y = metaTop + rule;
      items.forEach((b) => {
        y += b.gap;
        b.draw(y);
        y += b.h;
      });
    };

    // 9. title: the largest size that fits in the room between the logo and the meta block
    const drawTitle = () => {
      const text = title.toLocaleUpperCase('fr');
      const bottom = hasMeta ? metaTop - 0.05 * W : footerTop - 0.08 * W;
      // the title stays under the logo and under whatever sits at the top right
      const decoBottom = hasPhoto ? m + D : dy + 1.14 * r;
      const titleTop = Math.max(heroBottom + 0.045 * W, decoBottom + 0.03 * W);
      const room = bottom - titleTop;
      const words = text.split(/[ \t\n]+/).filter(Boolean);
      const maxPx = 0.15 * W;
      const minPx = 0.045 * W;
      let px = minPx;
      let lines: string[] | null = null;
      for (let p = maxPx; p >= minPx && !lines; p -= 2) {
        setFont(ctx, 700, p, DISPLAY);
        const l = wrap(ctx, text, cw);
        if (l.length <= 4 && words.every((w) => ctx.measureText(w).width <= cw) && 0.72 * p + (l.length - 1) * 0.98 * p <= room) {
          px = p;
          lines = l;
        }
      }
      if (!lines) {
        setFont(ctx, 700, px, DISPLAY);
        lines = clampLines(ctx, text, cw, Math.max(1, Math.floor((room - 0.72 * px) / (0.98 * px)) + 1));
      }
      setFont(ctx, 700, px, DISPLAY);
      ctx.fillStyle = textColour;
      lines.forEach((l, i) => ctx.fillText(l, m, bottom - (lines.length - 1 - i) * 0.98 * px));
    };

    if (hasMeta) drawMeta();
    if (title) drawTitle();
    drawFooter();
  };

  /* ------------------------------------------------------------ wiring */
  let queued = false;
  function redraw() {
    if (queued) return;
    queued = true;
    requestAnimationFrame(() => {
      queued = false;
      drawRingPreviews();
      drawCard();
    });
  }

  const sync = () => {
    const typedTitle = tidy(titleInput.value);
    const ready = typedTitle !== '' && loaded(logos[slug]);
    download.disabled = !ready;
    hint.hidden = ready;
    const city = (data.festivals[slug] ?? data.generic).city;
    canvas.setAttribute('aria-label', typedTitle ? `${previewAlt} : ${city} — ${typedTitle}` : previewAlt);
    redraw();
  };

  cityBtns.forEach((b) =>
    b.addEventListener('click', () => {
      slug = b.dataset.slug ?? '';
      cityBtns.forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
      datesValue.textContent = b.dataset.dates ?? '';
      datesLine.hidden = !b.dataset.dates;
      sync();
    }),
  );
  [titleInput, whenInput, placeInput, orgInput].forEach((i) => i.addEventListener('input', sync));
  formatBtns.forEach((b) =>
    b.addEventListener('click', () => {
      format = b.dataset.fmt as typeof format;
      formatBtns.forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
      redraw();
    }),
  );
  download.addEventListener('click', () => {
    drawCard();
    save(canvas, `festival-de-lapprendre-2027-${slug ? `${slug}-` : ''}${format}.png`);
  });

  const loadFonts = () =>
    Promise.all(['700 40px "Archivo Narrow"', '600 40px "Archivo Narrow"', '400 20px Roboto', '500 20px Roboto'].map((f) => document.fonts.load(f))).then(() => {
      root.dataset.fontsReady = 'true';
      redraw();
    });
  void loadFonts();
  void document.fonts.ready.then(redraw);

  root.querySelectorAll<HTMLElement>('[data-fk-js]').forEach((el) => (el.hidden = false));
  root.querySelectorAll('[data-fk-nojs]').forEach((el) => el.remove());
  setControls();
  sync();
}
