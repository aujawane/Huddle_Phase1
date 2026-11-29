import sharp from "sharp";
export const LOGO_BUCKET = "huddle-club-logos";
import { MAX_LOGO_BYTES } from "./logo-input";
export { MAX_LOGO_BYTES } from "./logo-input";
export async function encodeLogo(bytes: Uint8Array) {
  if (bytes.length === 0 || bytes.length > MAX_LOGO_BYTES) throw new Error("Choose an image up to 2 MB.");
  const image = sharp(bytes, { limitInputPixels: 16000000, animated: false });
  const meta = await image.metadata();
  if (!["jpeg", "png", "webp"].includes(meta.format ?? "") || (meta.pages ?? 1) > 1) throw new Error("Choose a still PNG, JPEG, or WebP image.");
  const size = Math.min(512, meta.width ?? 512, meta.height ?? 512);
  return image.rotate().resize(size, size, { fit: "cover" }).webp({ quality: 85 }).toBuffer();
}
