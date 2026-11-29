import { test } from "node:test";
import assert from "node:assert/strict";
import sharp from "sharp";
import { authEmail, authPassword } from "../lib/auth-input";
import { encodeLogo, MAX_LOGO_BYTES } from "../lib/logos";
test("auth input rejects invalid emails, short registration passwords and excessive input", () => {
  assert.equal(authEmail(" MANAGER@example.com "), "manager@example.com");
  assert.throws(() => authEmail("not-an-email"));
  assert.throws(() => authPassword("short", true));
  assert.throws(() => authPassword("x".repeat(129), true));
  assert.equal(authPassword("twelve-or-more-characters", true), "twelve-or-more-characters");
});
test("logo processing rejects executable formats and limits bytes, strips metadata, produces WebP", async () => {
  await assert.rejects(encodeLogo(Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" width="1" height="1"></svg>')));
  await assert.rejects(encodeLogo(new Uint8Array(MAX_LOGO_BYTES + 1)));
  await assert.rejects(encodeLogo(new Uint8Array()));
  await assert.rejects(encodeLogo(Buffer.from("not an image")));
  const png = await sharp({ create: { width: 64, height: 32, channels: 3, background: "#c8f169" } }).png().toBuffer();
  const webp = await encodeLogo(png);
  const meta = await sharp(webp).metadata();
  assert.equal(meta.format, "webp");
  assert.equal(meta.width, meta.height);
  assert.equal(meta.exif, undefined);
});
