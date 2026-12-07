// Unit tests for the upload image sniffer (src/lib/media/sniff.ts). No database needed.
// Every real image in /public is checked against sharp's reading of the same file.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync, statSync } from "node:fs";
import path from "node:path";
import sharp from "sharp";
import { sniffImage } from "../../src/lib/media/sniff.ts";

function files(dir) {
  return readdirSync(dir).flatMap((name) => {
    const p = path.join(dir, name);
    return statSync(p).isDirectory() ? files(p) : [p];
  });
}

const FORMAT_MIME = { jpeg: "image/jpeg", png: "image/png", webp: "image/webp", gif: "image/gif", heif: "image/avif" };

test("matches sharp on every raster image in /public", async () => {
  const images = files("public").filter((f) => /\.(png|jpe?g|webp|gif|avif)$/i.test(f));
  assert.ok(images.length > 20);
  for (const file of images) {
    const bytes = new Uint8Array(readFileSync(file));
    const meta = await sharp(bytes).metadata();
    const found = sniffImage(bytes);
    assert.ok(found, `not recognised: ${file}`);
    assert.equal(found.mime, FORMAT_MIME[meta.format], file);
    assert.equal(found.width, meta.width, `${file} width`);
    assert.equal(found.height, meta.height, `${file} height`);
  }
});

test("reads generated AVIF, GIF and lossless WebP", async () => {
  const base = sharp({ create: { width: 321, height: 123, channels: 3, background: "#336699" } });
  for (const [fmt, mime] of [["avif", "image/avif"], ["gif", "image/gif"], ["webp", "image/webp"]]) {
    const buf = await base.clone().toFormat(fmt, fmt === "webp" ? { lossless: true } : {}).toBuffer();
    assert.deepEqual(sniffImage(new Uint8Array(buf)), { mime, width: 321, height: 123 }, fmt);
  }
});

test("refuses SVG, HTML, text renamed as an image, and empty files", () => {
  for (const file of files("public").filter((f) => f.endsWith(".svg"))) {
    assert.equal(sniffImage(new Uint8Array(readFileSync(file))), null, file);
  }
  const enc = new TextEncoder();
  assert.equal(sniffImage(enc.encode("<html><script>alert(1)</script></html>")), null);
  assert.equal(sniffImage(enc.encode("GIF89a")), null, "truncated header");
  assert.equal(sniffImage(new Uint8Array()), null);
});

test("refuses absurd dimensions (decompression bombs)", () => {
  const png = new Uint8Array(32);
  png.set([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0, 0, 13, 0x49, 0x48, 0x44, 0x52]);
  new DataView(png.buffer).setUint32(16, 50_000);
  new DataView(png.buffer).setUint32(20, 50_000);
  assert.equal(sniffImage(png), null);
});
