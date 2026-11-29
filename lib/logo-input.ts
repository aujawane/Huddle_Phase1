// Browser-safe metadata checks only. Sharp remains the authoritative server validator.
export const MAX_LOGO_BYTES = 2 * 1024 * 1024;
export const LOGO_ACCEPT = 'image/png,image/jpeg,image/webp';
export function logoFileError(file: {size:number;type:string;name:string}):string|null {
  if(!file.size)return 'Choose a nonempty PNG, JPEG, or WebP image.';
  if(file.size>MAX_LOGO_BYTES)return 'Choose an image up to 2 MB.';
  if(file.type?!['image/png','image/jpeg','image/webp'].includes(file.type):! /\.(png|jpe?g|webp)$/i.test(file.name))return 'Choose a PNG, JPEG, or WebP image.';
  return null;
}
