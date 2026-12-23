import { pickFile } from './pickFile.web';

const MAX = 220;

/** Come photo.ts, ma con il canvas del browser: Safari non scrive WebP e ripiega da solo su PNG. */
export async function pickPhoto(): Promise<string | null> {
  const file = await pickFile('image/*');
  if (!file) return null;
  const url = URL.createObjectURL(file);
  try {
    const image = new Image();
    image.src = url;
    await image.decode();
    const scale = Math.min(1, MAX / Math.max(image.naturalWidth, image.naturalHeight));
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(image.naturalWidth * scale);
    canvas.height = Math.round(image.naturalHeight * scale);
    canvas.getContext('2d')!.drawImage(image, 0, 0, canvas.width, canvas.height);
    return canvas.toDataURL('image/webp', 0.88);
  } finally {
    URL.revokeObjectURL(url);
  }
}
