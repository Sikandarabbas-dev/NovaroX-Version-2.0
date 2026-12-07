// Identifies an uploaded image from its bytes (never from the file name or the browser's
// claimed type) and reads its pixel size. Only raster formats are accepted: SVG can carry
// scripts, so it is refused. No dependencies; pure function so it can be unit-tested.

export const ALLOWED_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp", "image/avif", "image/gif"] as const;
export type ImageType = (typeof ALLOWED_IMAGE_TYPES)[number];
export const EXTENSIONS: Record<ImageType, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/avif": "avif",
  "image/gif": "gif",
};
export const MAX_UPLOAD_BYTES = 8 * 1024 * 1024;
const MAX_SIDE = 12_000;

export type SniffResult = { mime: ImageType; width: number; height: number };

const ascii = (b: Uint8Array, start: number, len: number) => String.fromCharCode(...b.subarray(start, start + len));
const u16be = (b: Uint8Array, i: number) => (b[i] << 8) | b[i + 1];
const u16le = (b: Uint8Array, i: number) => b[i] | (b[i + 1] << 8);
const u24le = (b: Uint8Array, i: number) => b[i] | (b[i + 1] << 8) | (b[i + 2] << 16);
const u32be = (b: Uint8Array, i: number) => ((b[i] << 24) >>> 0) + ((b[i + 1] << 16) | (b[i + 2] << 8) | b[i + 3]);

function png(b: Uint8Array): SniffResult | null {
  const sig = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
  if (b.length < 24 || !sig.every((v, i) => b[i] === v) || ascii(b, 12, 4) !== "IHDR") return null;
  return { mime: "image/png", width: u32be(b, 16), height: u32be(b, 20) };
}

function jpeg(b: Uint8Array): SniffResult | null {
  if (b.length < 4 || b[0] !== 0xff || b[1] !== 0xd8 || b[2] !== 0xff) return null;
  let i = 2;
  while (i + 9 < b.length) {
    if (b[i] !== 0xff) return null;
    const marker = b[i + 1];
    if (marker === 0xff) {
      i++;
      continue;
    }
    if (marker === 0xd8 || marker === 0x01 || (marker >= 0xd0 && marker <= 0xd7)) {
      i += 2;
      continue;
    }
    const len = u16be(b, i + 2);
    // SOF0–SOF15, except DHT (C4), JPG (C8) and DAC (CC).
    if (marker >= 0xc0 && marker <= 0xcf && marker !== 0xc4 && marker !== 0xc8 && marker !== 0xcc) {
      return { mime: "image/jpeg", height: u16be(b, i + 5), width: u16be(b, i + 7) };
    }
    if (marker === 0xda || len < 2) return null; // start of scan before a frame header: broken
    i += 2 + len;
  }
  return null;
}

function webp(b: Uint8Array): SniffResult | null {
  if (b.length < 30 || ascii(b, 0, 4) !== "RIFF" || ascii(b, 8, 4) !== "WEBP") return null;
  const chunk = ascii(b, 12, 4);
  if (chunk === "VP8 ") {
    if (b[23] !== 0x9d || b[24] !== 0x01 || b[25] !== 0x2a) return null;
    return { mime: "image/webp", width: u16le(b, 26) & 0x3fff, height: u16le(b, 28) & 0x3fff };
  }
  if (chunk === "VP8L") {
    if (b[20] !== 0x2f) return null;
    const bits = b[21] | (b[22] << 8) | (b[23] << 16) | (b[24] << 24);
    return { mime: "image/webp", width: (bits & 0x3fff) + 1, height: ((bits >>> 14) & 0x3fff) + 1 };
  }
  if (chunk === "VP8X") {
    return { mime: "image/webp", width: u24le(b, 24) + 1, height: u24le(b, 27) + 1 };
  }
  return null;
}

function gif(b: Uint8Array): SniffResult | null {
  const head = ascii(b, 0, 6);
  if (b.length < 10 || (head !== "GIF87a" && head !== "GIF89a")) return null;
  return { mime: "image/gif", width: u16le(b, 6), height: u16le(b, 8) };
}

function avif(b: Uint8Array): SniffResult | null {
  if (b.length < 32 || ascii(b, 4, 4) !== "ftyp") return null;
  const ftypSize = u32be(b, 0);
  const brands: string[] = [];
  for (let i = 8; i + 4 <= Math.min(ftypSize, 64); i += 4) brands.push(ascii(b, i, 4));
  if (!brands.includes("avif") && !brands.includes("avis")) return null;
  // The first 'ispe' (image spatial extents) property holds the primary image size.
  const limit = Math.min(b.length - 16, 64 * 1024);
  for (let i = 8; i < limit; i++) {
    if (b[i] === 0x69 && b[i + 1] === 0x73 && b[i + 2] === 0x70 && b[i + 3] === 0x65) {
      return { mime: "image/avif", width: u32be(b, i + 8), height: u32be(b, i + 12) };
    }
  }
  return null;
}

/** The image type and size, or null when the bytes are not a supported, sane image. */
export function sniffImage(bytes: Uint8Array): SniffResult | null {
  const found = png(bytes) ?? jpeg(bytes) ?? webp(bytes) ?? gif(bytes) ?? avif(bytes);
  if (!found) return null;
  if (!(found.width > 0 && found.height > 0 && found.width <= MAX_SIDE && found.height <= MAX_SIDE)) return null;
  return found;
}
