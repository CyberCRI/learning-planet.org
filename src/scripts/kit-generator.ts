/**
 * Kit generators: the LinkedIn profile-photo ring and the personalised post image.
 * Everything runs in the browser on <canvas>. The chosen photo is read with createImageBitmap
 * and kept in memory: it is never uploaded, never sent in a request, never stored.
 *
 * RING GEOMETRY, in fractions of the avatar diameter D. Same numbers as scripts/build-kit-ring.mjs,
 * which draws the static overlay file.
 *   ring   0.08 thick, five 72-degree segments, hard stops, clockwise from 12 o'clock
 *          (green, blue, lilac, coral, yellow). Outer edge = D. Inner radius 0.42.
 *   gap    0.02 of paper (radius 0.40 to 0.42)
 *   photo  circle of diameter 0.80 (radius 0.40)
 *   icon   festival disc, diameter 0.26, plus a 0.02 paper outline (outer radius 0.15),
 *          centred 0.35 from the centre at 45 degrees below horizontal, right side:
 *          the outline touches the circle D from inside.
 *
 * POST IMAGE: 1200x1200 or 1080x1350. u = width / 1200 scales every size. Margins 8% of the width.
 * Top row: tint disc (concentric with the photo, partly off-canvas), ringed photo on the right,
 * statement and wordmark at the left, their bottom edge on the photo's bottom edge.
 * Below: name, role, hairline, session, footer. Free vertical space is shared between the gaps.
 * Independent event (last option of the session list): the title and the date-and-time line are typed
 * by the partner, and a small grey line under them says that the event is independent.
 */

const PAPER = '#fbfaf7';
const INK = '#0b2b33';
const INK_SOFT = '#3f5a60';
const INK_FAINT = '#5b7077'; // --ink-faint in global.css: AA on paper for small text
const SEG = ['#00dba7', '#6cd5ff', '#d6a2ff', '#ff9473', '#ffcc00'];
const DISPLAY = '"Archivo Narrow", "Arial Narrow", sans-serif';
const BODY = 'Roboto, Arial, sans-serif';
const MAX_WORKING = 2000;
const TAU = Math.PI * 2;

type Photo = { canvas: HTMLCanvasElement; w: number; h: number };
type View = { zoom: number; x: number; y: number };
type Role = 'speaker' | 'host';
type Lang = 'en' | 'fr';
type CardData = {
  sessions: Record<string, { title: string; en: string; fr: string }>;
  text: {
    en: { statement: Record<Role, string>; independentNote: string; dates: string };
    fr: { statement: Record<Role, string>; independentNote: string; dates: string };
    site: string;
  };
  independent: string;
};

const root = document.querySelector<HTMLElement>('[data-k-gen]');
if (root) init(root);

function init(root: HTMLElement) {
  const $ = <T extends HTMLElement>(sel: string) => root.querySelector<T>(sel);
  const cardData = JSON.parse(document.getElementById('k-card-data')?.textContent ?? '{}') as CardData;

  /* ------------------------------------------------------------ state */
  let photo: Photo | null = null;
  const view: View = { zoom: 1, x: 0, y: 0 };
  let format: 'square' | 'portrait' = 'square';
  const icon = new Image();
  const wordmark = new Image();

  /* ------------------------------------------------------------ elements */
  const ringCanvas = $<HTMLCanvasElement>('[data-ring-canvas]')!;
  const smallProfile = $<HTMLCanvasElement>('[data-ring-small="96"]')!;
  const smallFeed = $<HTMLCanvasElement>('[data-ring-small="48"]')!;
  const fileInput = $<HTMLInputElement>('[data-ring-file]')!;
  const fileLabel = $<HTMLElement>('[data-ring-file-label]')!;
  const zoomInput = $<HTMLInputElement>('[data-ring-zoom]')!;
  const zoomOut = $<HTMLOutputElement>('[data-ring-zoom-out]')!;
  const resetBtn = $<HTMLButtonElement>('[data-ring-reset]')!;
  const ringDownload = $<HTMLButtonElement>('[data-ring-download]')!;
  const status = $<HTMLElement>('[data-gen-status]')!;
  const cardCanvas = $<HTMLCanvasElement>('[data-card-canvas]')!;
  const cardDownload = $<HTMLButtonElement>('[data-card-download]')!;
  const nameInput = $<HTMLInputElement>('[data-card-name]')!;
  const nameLabel = $<HTMLElement>('[data-card-name-label]')!;
  const orgInput = $<HTMLInputElement>('[data-card-org]')!;
  const eventTitleInput = $<HTMLInputElement>('[data-card-event-title]')!;
  const eventWhenInput = $<HTMLInputElement>('[data-card-event-when]')!;
  const eventFields = Array.from(root.querySelectorAll<HTMLElement>('[data-card-event]'));
  const sessionSelect = document.getElementById('k-b-session') as HTMLSelectElement | null;
  const formatBtns = Array.from(root.querySelectorAll<HTMLButtonElement>('[data-fmt]'));
  const labels = { speaker: nameLabel.dataset.speaker ?? '', host: nameLabel.dataset.host ?? '' };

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

  type RingOpts = { photo: boolean; bigIcon?: boolean };
  /** The ringed avatar: segments, paper gap, photo (or stand-in), icon disc. Does not paint the corners. */
  const drawRing = (ctx: CanvasRenderingContext2D, cx: number, cy: number, D: number, o: RingOpts) => {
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
    if (o.photo && photo) drawPhoto(ctx, cx, cy, 0.8 * D);
    else if (o.bigIcon && icon.complete && icon.naturalWidth) ctx.drawImage(icon, cx - 0.4 * D, cy - 0.4 * D, 0.8 * D, 0.8 * D);
    else drawSilhouette(ctx, cx, cy, 0.8 * D);
    ctx.restore();

    if (!o.bigIcon && icon.complete && icon.naturalWidth) {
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
    drawRing(ctx, canvas.width / 2, canvas.height / 2, canvas.width, { photo: true });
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

  /* ------------------------------------------------------------ interaction */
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

  ringDownload.addEventListener('click', () => {
    if (!photo) return;
    const c = document.createElement('canvas');
    c.width = c.height = 1000;
    paintAvatar(c);
    save(c, 'learning-planet-festival-2027-profile-photo.png');
  });

  /* ------------------------------------------------------------ text helpers */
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

  /** Greedy wrap on spaces; a word wider than the box is split by characters. */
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
    text.split(/\s+/).filter(Boolean).forEach(push);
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

  /* ------------------------------------------------------------ the post image */
  const readState = () => {
    const role = (document.querySelector<HTMLElement>('[data-k-role] [aria-pressed="true"]')?.dataset.role ?? 'speaker') as Role;
    const lang = (document.querySelector<HTMLElement>('[data-k-blang] [aria-pressed="true"]')?.dataset.lang ?? 'en') as Lang;
    const session = sessionSelect?.value ?? '';
    return {
      role,
      lang,
      session,
      independent: session === cardData.independent,
      eventTitle: eventTitleInput.value.trim(),
      eventWhen: eventWhenInput.value.trim(),
      name: nameInput.value.trim(),
      org: orgInput.value.trim(),
    };
  };

  const drawCard = () => {
    const W = format === 'square' ? 1200 : 1080;
    const H = format === 'square' ? 1200 : 1350;
    if (cardCanvas.width !== W || cardCanvas.height !== H) {
      cardCanvas.width = W;
      cardCanvas.height = H;
    }
    const ctx = cardCanvas.getContext('2d')!;
    const { role, lang, session, independent, eventTitle, eventWhen, name, org } = readState();
    const T = cardData.text[lang];
    // what the session block prints: a programme session, or the partner's own event (either line may be empty)
    const listed = !independent && session ? cardData.sessions[session] : undefined;
    const sess: { title: string; when: string; note: string } | undefined = independent
      ? eventTitle || eventWhen
        ? { title: eventTitle, when: eventWhen, note: T.independentNote }
        : undefined
      : listed
        ? { title: listed.title, when: listed[lang], note: '' }
        : undefined;
    const u = W / 1200;
    const m = 0.07 * W;
    const cw = W - 2 * m;
    ctx.textBaseline = 'alphabetic';
    ctx.textAlign = 'left';
    ctx.fillStyle = PAPER;
    ctx.fillRect(0, 0, W, H);

    // photo geometry: the ring's outer edge sits on the right margin and the top margin
    const D = (format === 'square' ? 0.42 : 0.5) * W;
    const pcx = W - m - D / 2;
    const pcy = m + D / 2;

    // 1. tint disc, concentric with the photo, partly off-canvas
    ctx.fillStyle = 'rgba(255, 204, 0, 0.1)';
    ctx.beginPath();
    ctx.arc(pcx, pcy, 0.92 * D, 0, TAU);
    ctx.fill();

    // 2. five-colour hard-stop bar on the top edge
    const bh = Math.round(14 * u);
    SEG.forEach((c, i) => {
      ctx.fillStyle = c;
      ctx.fillRect(Math.round((i * W) / 5), 0, Math.round(((i + 1) * W) / 5) - Math.round((i * W) / 5), bh);
    });

    // 3. ringed photo (festival icon in the circle when there is no photo)
    drawRing(ctx, pcx, pcy, D, { photo: true, bigIcon: !photo });

    // 4. statement + wordmark stack
    const hasName = name.length > 0;
    const wmRatio = wordmark.naturalWidth ? wordmark.naturalHeight / wordmark.naturalWidth : 0.369;
    /** Statement above the wordmark, both left-aligned on the margin, their bottom edge at `bottom`. */
    const drawStack = (bottom: number, maxW: number, wmW: number, eyebrowPx: number) => {
      const wmH = wmW * wmRatio;
      const wmY = bottom - wmH;
      if (wordmark.complete && wordmark.naturalWidth) ctx.drawImage(wordmark, m, wmY, wmW, wmH);
      // eyebrow: letter-spaced uppercase; one line if it fits at 21u or more, otherwise two lines
      const text = T.statement[role].toLocaleUpperCase(lang);
      let px = eyebrowPx;
      setFont(ctx, 600, px, DISPLAY);
      while (px > 21 * u && trackedWidth(ctx, text, 0.16 * px) > maxW) setFont(ctx, 600, (px -= 1), DISPLAY);
      let lines = [text];
      if (trackedWidth(ctx, text, 0.16 * px) > maxW) {
        px = 24 * u;
        setFont(ctx, 600, px, DISPLAY);
        const words = text.split(' ');
        let cut = words.length - 1;
        while (cut > 1 && trackedWidth(ctx, words.slice(0, cut).join(' '), 0.16 * px) > maxW) cut--;
        lines = [words.slice(0, cut).join(' '), words.slice(cut).join(' ')];
      }
      ctx.fillStyle = INK;
      const base = wmY - 0.03 * W;
      lines.forEach((l, i) => drawTracked(ctx, l, m, base - (lines.length - 1 - i) * px * 1.35, 0.16 * px));
    };
    const colW = pcx - D / 2 - 0.05 * W - m;
    const wmW = Math.min(colW, 0.34 * W);
    const heroBottom = m + D;
    if (hasName) drawStack(heroBottom, colW, wmW, 27 * u);

    // 5. lower blocks. Each is measured first so the free space can be shared between the gaps.
    // When the content is too tall (long name, long title), the name is set smaller until the gaps are comfortable.
    const footerPx = 21 * u;
    const footerTop = H - m - footerPx * 0.72;
    type Block = { h: number; draw: (y: number) => void };
    const hasSess = !!sess;
    const nameText = name.toLocaleUpperCase(lang);

    setFont(ctx, 400, 28 * u, BODY);
    const orgLines = org ? clampLines(ctx, org, cw, 2) : [];
    const orgLH = 28 * u * 1.35;
    const orgH = orgLines.length ? 0.022 * W + orgLines.length * orgLH : 0;
    const drawOrg = (y: number) => {
      setFont(ctx, 400, 28 * u, BODY);
      ctx.fillStyle = INK_SOFT;
      orgLines.forEach((l, i) => ctx.fillText(l, m, y + 0.022 * W + 28 * u + i * orgLH));
    };

    const nameBlockFor = (px: number): Block => {
      setFont(ctx, 700, px, DISPLAY);
      const lines = clampLines(ctx, nameText, cw, 2);
      const lh = px * 0.94;
      return {
        h: px * 0.72 + (lines.length - 1) * lh + orgH,
        draw: (y) => {
          setFont(ctx, 700, px, DISPLAY);
          ctx.fillStyle = INK;
          lines.forEach((l, i) => ctx.fillText(l, m, y + px * 0.72 + i * lh));
          drawOrg(y + px * 0.72 + (lines.length - 1) * lh);
        },
      };
    };
    /** The largest size at which the name fits on at most two lines. */
    const fitName = (maxPx: number, minPx: number) => {
      let px = maxPx;
      for (; px > minPx; px -= 2) {
        setFont(ctx, 700, px, DISPLAY);
        if (wrap(ctx, nameText, cw).length <= 2) break;
      }
      return px;
    };
    // no name: the statement and a large wordmark take the lead
    const leadBlockFor = (frac: number): Block => {
      const wm2 = frac * W;
      const eb = 36 * u;
      const wmH = wm2 * wmRatio;
      const stackH = eb * 0.72 + 0.035 * W + wmH;
      return {
        h: stackH + orgH,
        draw: (y) => {
          const top = y + eb * 0.72;
          setFont(ctx, 600, eb, DISPLAY);
          ctx.fillStyle = INK;
          drawTracked(ctx, T.statement[role].toLocaleUpperCase(lang), m, top, 0.16 * eb);
          if (wordmark.complete && wordmark.naturalWidth) ctx.drawImage(wordmark, m, top + 0.035 * W, wm2, wmH);
          drawOrg(y + stackH);
        },
      };
    };

    let sessionBlock: Block | null = null;
    if (sess) {
      const tPx = 0.04 * W;
      setFont(ctx, 600, tPx, DISPLAY);
      const tLines = sess.title ? clampLines(ctx, sess.title, cw, 3) : [];
      const tLH = tPx * 1.1;
      let timePx = 0.0235 * W;
      let when = sess.when;
      setFont(ctx, 400, timePx, BODY);
      while (timePx > 14 * u && ctx.measureText(when).width > cw) setFont(ctx, 400, (timePx -= 1), BODY);
      if (when && ctx.measureText(when).width > cw) when = ellipsize(ctx, when, cw);
      const whenPx = timePx;
      const pad = 0.028 * W;
      const rule = Math.max(1, Math.round(2 * u));
      const titleH = tLines.length ? tPx * 0.72 + (tLines.length - 1) * tLH : 0;
      const whenGap = tLines.length && when ? 0.022 * W : 0;
      const whenH = when ? whenPx * 0.72 : 0;
      // independent event: one small grey line under the title and the date
      const note = sess.note;
      const notePx = 0.02 * W;
      const noteGap = note ? 0.02 * W : 0;
      const noteH = note ? notePx * 0.72 : 0;
      sessionBlock = {
        h: rule + pad + titleH + whenGap + whenH + noteGap + noteH,
        draw: (y) => {
          ctx.fillStyle = INK;
          ctx.fillRect(m, y, cw, rule);
          setFont(ctx, 600, tPx, DISPLAY);
          const t0 = y + rule + pad;
          tLines.forEach((l, i) => ctx.fillText(l, m, t0 + tPx * 0.72 + i * tLH));
          const whenBase = t0 + titleH + whenGap + whenH;
          if (when) {
            setFont(ctx, 400, whenPx, BODY);
            ctx.fillStyle = INK_SOFT;
            ctx.fillText(when, m, whenBase);
          }
          if (note) {
            setFont(ctx, 400, notePx, BODY);
            ctx.fillStyle = INK_FAINT;
            ctx.fillText(note, m, whenBase + noteGap + noteH);
          }
        },
      };
    }

    const comfy = 0.028 * W;
    const maxPx = (hasSess ? 0.09 : 0.115) * W * (format === 'portrait' ? 1.08 : 1);
    const minPx = 0.045 * W;
    let nameBlock: Block;
    const roomFor = (n: Block) => (footerTop - 0.035 * W - heroBottom - n.h - (sessionBlock?.h ?? 0)) / (sessionBlock ? 2 : 1);
    if (!hasName) {
      let frac = 0.62;
      nameBlock = leadBlockFor(frac);
      while (roomFor(nameBlock) < comfy && frac > 0.34) nameBlock = leadBlockFor((frac -= 0.02));
    } else {
      let px = fitName(maxPx, minPx);
      nameBlock = nameBlockFor(px);
      while (roomFor(nameBlock) < comfy && px > minPx) nameBlock = nameBlockFor((px -= 2));
    }
    const blocks = sessionBlock ? [nameBlock, sessionBlock] : [nameBlock];

    // free space: shared between the gaps (photo to name, name to session, last block to footer)
    const used = blocks.reduce((s, b) => s + b.h, 0);
    const avail = footerTop - 0.035 * W - heroBottom - used;
    const gap = Math.max(0.012 * W, Math.min(comfy, avail / blocks.length));
    const free = Math.max(0, avail - gap * blocks.length);
    const weights = hasSess ? [1, 1.1, 0.6] : [0.7, 1];
    const wSum = weights.reduce((s, x) => s + x, 0);
    let y = heroBottom;
    blocks.forEach((b, i) => {
      y += gap + (free * weights[i]) / wSum;
      b.draw(y);
      y += b.h;
    });

    // 6. footer
    setFont(ctx, 600, footerPx, DISPLAY);
    ctx.fillStyle = INK;
    drawTracked(ctx, T.dates.toLocaleUpperCase(lang), m, H - m, 0.14 * footerPx);
    setFont(ctx, 500, footerPx, BODY);
    ctx.textAlign = 'right';
    ctx.fillText(cardData.text.site, W - m, H - m);
    ctx.textAlign = 'left';
  };

  /* ------------------------------------------------------------ wiring */
  let queued = false;
  const redraw = () => {
    if (queued) return;
    queued = true;
    requestAnimationFrame(() => {
      queued = false;
      drawRingPreviews();
      drawCard();
    });
  };

  const syncLabels = () => {
    nameLabel.textContent = labels[readState().role];
    redraw();
  };
  nameInput.addEventListener('input', redraw);
  orgInput.addEventListener('input', redraw);
  /** The event fields show only while the independent-event option is selected. */
  const syncEvent = () => {
    const on = sessionSelect?.value === cardData.independent;
    eventFields.forEach((el) => (el.hidden = !on));
  };
  sessionSelect?.addEventListener('change', () => {
    syncEvent();
    redraw();
  });
  eventTitleInput.addEventListener('input', redraw);
  eventWhenInput.addEventListener('input', redraw);
  // The role and language toggles belong to KitScript, which updates aria-pressed on click.
  // Wait one tick so that the new state is in the DOM.
  document.addEventListener('click', (e) => {
    const t = e.target as HTMLElement;
    if (t.closest('[data-k-role], [data-k-blang], [data-k-lang]')) window.setTimeout(syncLabels, 0);
  });
  formatBtns.forEach((b) =>
    b.addEventListener('click', () => {
      format = b.dataset.fmt as typeof format;
      formatBtns.forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
      redraw();
    }),
  );
  cardDownload.addEventListener('click', () => {
    const { role } = readState();
    drawCard();
    save(cardCanvas, `learning-planet-festival-2027-${role}-${format}.png`);
  });

  icon.onload = redraw;
  wordmark.onload = redraw;
  icon.src = root.dataset.icon ?? '';
  wordmark.src = root.dataset.wordmark ?? '';

  const loadFonts = () =>
    Promise.all(['700 40px "Archivo Narrow"', '600 40px "Archivo Narrow"', '400 20px Roboto', '500 20px Roboto'].map((f) => document.fonts.load(f))).then(() => {
      root.dataset.fontsReady = 'true';
      redraw();
    });
  void loadFonts();
  void document.fonts.ready.then(redraw);

  root.querySelectorAll<HTMLElement>('[data-gen-js]').forEach((el) => (el.hidden = false));
  root.querySelectorAll('[data-gen-nojs]').forEach((el) => el.remove());
  setControls();
  syncEvent();
  syncLabels();
}
