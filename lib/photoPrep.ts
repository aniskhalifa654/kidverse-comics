/**
 * Gets any phone photo ready for the order form, in the browser, before it is uploaded.
 *
 * The order function and the PC only take JPG, PNG or WEBP. Phones also make other kinds:
 *   - iPhone HEIC / HEIF (Android "HEIF" too)
 *   - iPhone ProRAW and other camera RAW files (DNG)
 *   - photos over the 10 MB upload limit (48 MP iPhone shots)
 * Those are turned into one JPG here, so nothing changes on the server or the PC.
 * JPG, PNG and WEBP files under the limit are sent exactly as they are.
 */

export const MAX_PHOTO_MB = 10;
const MAX_BYTES = MAX_PHOTO_MB * 1024 * 1024;
/** Longest side of a converted photo. Plenty for the comic, and safe for phone memory. */
const MAX_SIDE = 4096;
const MAX_AREA = 16_000_000;

/** Thrown when the photo can't be opened at all. The form shows the friendly fallback message. */
export class PhotoPrepError extends Error {}

type Kind = "jpeg" | "png" | "webp" | "heif" | "tiff" | "other";

type Drawable = { src: CanvasImageSource; w: number; h: number; done: () => void };

function sniff(b: Uint8Array): Kind {
  if (b.length < 12) return "other";
  if (b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return "jpeg";
  if (b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4e && b[3] === 0x47) return "png";
  if (b[0] === 0x52 && b[1] === 0x49 && b[2] === 0x46 && b[3] === 0x46 && b[8] === 0x57 && b[9] === 0x45 && b[10] === 0x42 && b[11] === 0x50) return "webp";
  if (b[4] === 0x66 && b[5] === 0x74 && b[6] === 0x79 && b[7] === 0x70) {
    const brand = String.fromCharCode(b[8], b[9], b[10], b[11]);
    if (/^(heic|heix|hevc|hevx|heim|heis|hevm|hevs|mif1|msf1|mif2|MiHB|MiHE)$/.test(brand)) return "heif";
    return "other"; // avif and friends: the browser may open these itself
  }
  if ((b[0] === 0x49 && b[1] === 0x49 && b[2] === 0x2a && b[3] === 0x00) || (b[0] === 0x4d && b[1] === 0x4d && b[2] === 0x00 && b[3] === 0x2a)) return "tiff";
  return "other";
}

const MIME: Record<"jpeg" | "png" | "webp", string> = { jpeg: "image/jpeg", png: "image/png", webp: "image/webp" };
const EXT: Record<"jpeg" | "png" | "webp", string> = { jpeg: "jpg", png: "png", webp: "webp" };

function baseName(name: string): string {
  const n = (name || "photo").replace(/\.[^.]*$/, "").trim();
  return n || "photo";
}

/** Lets the browser open the picture itself (Safari opens HEIC; every browser opens JPG/PNG/WEBP). */
async function decodeNative(blob: Blob): Promise<Drawable | null> {
  if (typeof createImageBitmap === "function") {
    try {
      const bmp = await createImageBitmap(blob);
      if (bmp.width > 0 && bmp.height > 0) return { src: bmp, w: bmp.width, h: bmp.height, done: () => bmp.close() };
      bmp.close();
    } catch {
      /* try the <img> way */
    }
  }
  const url = URL.createObjectURL(blob);
  try {
    const img = new Image();
    img.decoding = "async";
    img.src = url;
    await img.decode();
    if (img.naturalWidth > 0 && img.naturalHeight > 0) {
      return { src: img, w: img.naturalWidth, h: img.naturalHeight, done: () => URL.revokeObjectURL(url) };
    }
  } catch {
    /* not a picture this browser knows */
  }
  URL.revokeObjectURL(url);
  return null;
}

/** HEIC/HEIF in Chrome, Edge, Firefox and Android: the libheif decoder, loaded only when needed. */
async function decodeHeic(blob: Blob): Promise<Drawable | null> {
  try {
    const { heicTo } = await import("heic-to/csp");
    const bmp = await heicTo({ blob, type: "bitmap" });
    if (bmp.width > 0 && bmp.height > 0) return { src: bmp, w: bmp.width, h: bmp.height, done: () => bmp.close() };
  } catch {
    /* damaged or unusual file */
  }
  return null;
}

/* ---------- DNG (iPhone ProRAW and other RAW files) ----------
 * A DNG holds the raw sensor data plus ready-made JPEG previews. iPhone ProRAW keeps a full-size
 * preview, so we take the biggest preview the browser can open and turn the camera's orientation
 * into real pixels. The raw data itself is never decoded. */

type Piece = { w: number; h: number; parts: { off: number; len: number }[]; tileW: number; tileH: number };

function readDngPreviews(buf: ArrayBuffer): { pieces: Piece[]; orientation: number } {
  const dv = new DataView(buf);
  const le = dv.getUint16(0) === 0x4949;
  const u16 = (o: number) => dv.getUint16(o, le);
  const u32 = (o: number) => dv.getUint32(o, le);
  const size: Record<number, number> = { 1: 1, 2: 1, 3: 2, 4: 4, 6: 1, 7: 1, 8: 2, 9: 4, 13: 4, 16: 8 };
  const pieces: Piece[] = [];
  let orientation = 1;
  const seen = new Set<number>();

  const values = (type: number, count: number, entry: number): number[] => {
    const bytes = (size[type] ?? 1) * count;
    const at = bytes <= 4 ? entry + 8 : u32(entry + 8);
    if (at + bytes > buf.byteLength || count > 100000) return [];
    const out: number[] = [];
    for (let i = 0; i < count; i++) out.push(type === 3 ? u16(at + 2 * i) : type === 4 || type === 13 ? u32(at + 4 * i) : dv.getUint8(at + i));
    return out;
  };

  const walk = (start: number, top: boolean) => {
    let off = start;
    let guard = 0;
    while (off > 0 && off + 2 <= buf.byteLength && !seen.has(off) && guard++ < 50) {
      seen.add(off);
      const n = u16(off);
      if (off + 2 + n * 12 + 4 > buf.byteLength) return;
      const tag = new Map<number, number[]>();
      for (let i = 0; i < n; i++) {
        const e = off + 2 + i * 12;
        tag.set(u16(e), values(u16(e + 2), u32(e + 4), e));
      }
      const one = (t: number) => tag.get(t)?.[0];
      if (top && one(274)) orientation = one(274)!;
      const w = one(256) ?? 0;
      const h = one(257) ?? 0;
      const comp = one(259) ?? 0;
      const photo = one(262) ?? -1;
      const sub = one(254) ?? 0;
      // Only finished pictures: YCbCr or RGB previews (JPEG, JPEG XL), or a ready-made "fast load"
      // preview. Skips the raw data and the depth / semantic masks.
      const jpegLike = comp === 6 || comp === 7 || comp === 34892 || comp === 52546;
      const picture = photo === 6 || photo === 2 || (photo === 34892 && comp === 34892 && sub === 1);
      if (w > 0 && h > 0 && jpegLike && picture && (sub === 0 || sub === 1)) {
        const so = tag.get(273) ?? [];
        const sc = tag.get(279) ?? [];
        const to = tag.get(324) ?? [];
        const tc = tag.get(325) ?? [];
        if (so.length === 1 && sc.length === 1) pieces.push({ w, h, parts: [{ off: so[0], len: sc[0] }], tileW: w, tileH: h });
        else if (to.length > 0 && to.length === tc.length && one(322) && one(323))
          pieces.push({ w, h, parts: to.map((o, i) => ({ off: o, len: tc[i] })), tileW: one(322)!, tileH: one(323)! });
      }
      const jif = one(513);
      const jifLen = one(514);
      if (jif && jifLen) pieces.push({ w: 0, h: 0, parts: [{ off: jif, len: jifLen }], tileW: 0, tileH: 0 });
      for (const s of tag.get(330) ?? []) walk(s, false);
      off = u32(off + 2 + n * 12);
    }
  };

  if (buf.byteLength < 16) return { pieces, orientation };
  walk(u32(4), true);
  // Biggest first. Pieces with unknown size (old-style JPEG pointer) are tried last.
  pieces.sort((a, b) => b.w * b.h - a.w * a.h);
  return { pieces, orientation };
}

/** Removes the EXIF block from a JPEG inside a DNG, so the browser does not turn it; the DNG's own
 * orientation is applied once, later. */
function jpegNoExif(buf: ArrayBuffer, off: number, len: number): Blob {
  const b = new Uint8Array(buf, off, len);
  if (b.length < 4 || b[0] !== 0xff || b[1] !== 0xd8) return new Blob([buf.slice(off, off + len)]);
  const keep: Uint8Array[] = [b.subarray(0, 2)];
  let i = 2;
  while (i + 4 <= b.length && b[i] === 0xff) {
    const marker = b[i + 1];
    if (marker === 0xda) break; // image data starts: keep the rest as it is
    const segLen = (b[i + 2] << 8) | b[i + 3];
    const end = i + 2 + segLen;
    if (end > b.length) break;
    const isExif = marker === 0xe1 && b[i + 4] === 0x45 && b[i + 5] === 0x78 && b[i + 6] === 0x69 && b[i + 7] === 0x66;
    if (!isExif) keep.push(b.subarray(i, end));
    i = end;
  }
  keep.push(b.subarray(i));
  return new Blob(keep as BlobPart[], { type: "image/jpeg" });
}

async function decodePiece(buf: ArrayBuffer, p: Piece): Promise<Drawable | null> {
  for (const part of p.parts) if (part.off + part.len > buf.byteLength || part.len <= 0) return null;
  if (p.parts.length === 1) {
    const d = await decodeNative(jpegNoExif(buf, p.parts[0].off, p.parts[0].len));
    if (!d) return null;
    if (p.w && p.h && (d.w < p.w * 0.9 || d.h < p.h * 0.9)) {
      // the browser only opened a small thumbnail inside it
      d.done();
      return null;
    }
    return d;
  }
  // tiled preview: open each tile and put them together
  const canvas = document.createElement("canvas");
  canvas.width = p.w;
  canvas.height = p.h;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;
  const across = Math.ceil(p.w / p.tileW);
  for (let i = 0; i < p.parts.length; i++) {
    const t = await decodeNative(jpegNoExif(buf, p.parts[i].off, p.parts[i].len));
    if (!t) return null;
    ctx.drawImage(t.src, (i % across) * p.tileW, Math.floor(i / across) * p.tileH);
    t.done();
  }
  return { src: canvas, w: p.w, h: p.h, done: () => (canvas.width = 0) };
}

/** Last resort for odd RAW files: look for any JPEG inside and keep the biggest that opens. */
async function scanForJpeg(buf: ArrayBuffer): Promise<Drawable | null> {
  const b = new Uint8Array(buf);
  const starts: number[] = [];
  for (let i = 0; i < b.length - 3 && starts.length < 40; i++) {
    if (b[i] === 0xff && b[i + 1] === 0xd8 && b[i + 2] === 0xff && (b[i + 3] === 0xe0 || b[i + 3] === 0xe1 || b[i + 3] === 0xdb || b[i + 3] === 0xc4 || b[i + 3] === 0xc0)) starts.push(i);
  }
  let best: Drawable | null = null;
  for (let k = 0; k < starts.length; k++) {
    const end = k + 1 < starts.length ? starts[k + 1] : b.length;
    const d = await decodeNative(jpegNoExif(buf, starts[k], end - starts[k]));
    if (!d) continue;
    if (!best || d.w * d.h > best.w * best.h) {
      best?.done();
      best = d;
    } else d.done();
  }
  return best;
}

async function decodeDng(file: Blob): Promise<{ img: Drawable; orientation: number } | null> {
  const buf = await file.arrayBuffer();
  let parsed: ReturnType<typeof readDngPreviews>;
  try {
    parsed = readDngPreviews(buf);
  } catch {
    parsed = { pieces: [], orientation: 1 };
  }
  for (const p of parsed.pieces) {
    const d = await decodePiece(buf, p).catch(() => null);
    if (d) return { img: d, orientation: parsed.orientation };
  }
  const any = await scanForJpeg(buf).catch(() => null);
  return any ? { img: any, orientation: parsed.orientation } : null;
}

/* ---------- drawing and saving ---------- */

function toBlob(canvas: HTMLCanvasElement, quality: number): Promise<Blob | null> {
  return new Promise((resolve) => canvas.toBlob((b) => resolve(b), "image/jpeg", quality));
}

async function toJpeg(img: Drawable, orientation: number, name: string): Promise<File> {
  const turned = orientation >= 5 && orientation <= 8;
  let scale = Math.min(1, MAX_SIDE / Math.max(img.w, img.h), Math.sqrt(MAX_AREA / (img.w * img.h)));
  try {
    for (let attempt = 0; attempt < 4; attempt++) {
      const w = Math.max(1, Math.round(img.w * scale));
      const h = Math.max(1, Math.round(img.h * scale));
      const canvas = document.createElement("canvas");
      canvas.width = turned ? h : w;
      canvas.height = turned ? w : h;
      const ctx = canvas.getContext("2d");
      if (!ctx) throw new PhotoPrepError("no canvas");
      ctx.fillStyle = "#ffffff"; // see-through parts of a PNG become white, not black
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      // EXIF / DNG orientation (1 = already upright)
      switch (orientation) {
        case 2: ctx.transform(-1, 0, 0, 1, w, 0); break;
        case 3: ctx.transform(-1, 0, 0, -1, w, h); break;
        case 4: ctx.transform(1, 0, 0, -1, 0, h); break;
        case 5: ctx.transform(0, 1, 1, 0, 0, 0); break;
        case 6: ctx.transform(0, 1, -1, 0, h, 0); break;
        case 7: ctx.transform(0, -1, -1, 0, h, w); break;
        case 8: ctx.transform(0, -1, 1, 0, 0, w); break;
      }
      ctx.imageSmoothingQuality = "high";
      ctx.drawImage(img.src, 0, 0, w, h);
      for (const q of [0.92, 0.85]) {
        const blob = await toBlob(canvas, q);
        if (blob && blob.size > 0 && blob.size <= MAX_BYTES) {
          canvas.width = 0;
          return new File([blob], `${baseName(name)}.jpg`, { type: "image/jpeg", lastModified: Date.now() });
        }
      }
      canvas.width = 0;
      scale *= 0.75;
    }
  } finally {
    img.done();
  }
  throw new PhotoPrepError("could not save as JPG");
}

/**
 * Returns a JPG, PNG or WEBP file under 10 MB that the order function accepts.
 * Throws PhotoPrepError when the photo can't be opened in this browser.
 */
export async function preparePhoto(file: File): Promise<File> {
  if (!file || file.size === 0) throw new PhotoPrepError("empty file");
  const head = new Uint8Array(await file.slice(0, 16).arrayBuffer());
  const kind = sniff(head);

  // Already fine: send it exactly as it is (only fix a missing or wrong type label).
  if ((kind === "jpeg" || kind === "png" || kind === "webp") && file.size <= MAX_BYTES) {
    if (file.type === MIME[kind]) return file;
    return new File([file], `${baseName(file.name)}.${EXT[kind]}`, { type: MIME[kind], lastModified: file.lastModified });
  }

  let img: Drawable | null = null;
  let orientation = 1; // createImageBitmap and libheif already turn the picture upright

  if (kind === "tiff") {
    // Safari can open some TIFF files; RAW/DNG previews come next.
    const dng = await decodeDng(file);
    if (dng) {
      img = dng.img;
      orientation = dng.orientation;
    } else img = await decodeNative(file);
  } else {
    img = await decodeNative(file);
    if (!img && (kind === "heif" || kind === "other")) img = await decodeHeic(file);
  }

  if (!img) throw new PhotoPrepError("could not open photo");
  return toJpeg(img, orientation, file.name);
}

/**
 * The file picker's "accept" list. Safari on iPhone turns HEIC into JPG by itself when the list does
 * not name HEIC, and naming HEIC there makes Safari turn every photo into HEIC. Other browsers only
 * show HEIC and DNG files when the list names them.
 */
export function photoAccept(): string {
  if (typeof navigator === "undefined") return "image/*";
  const ua = navigator.userAgent;
  const appleWebKit = /AppleWebKit/.test(ua) && !/Chrome\/|Chromium\/|Edg\/|OPR\/|Android/.test(ua);
  return appleWebKit ? "image/*" : "image/*,.heic,.heif,.dng,image/heic,image/heif,image/x-adobe-dng";
}
