import { ImageManipulator, SaveFormat } from 'expo-image-manipulator';
import { launchImageLibraryAsync } from 'expo-image-picker';

const MAX = 220;

/** Apre la galleria e restituisce un data URI WebP (trasparenza inclusa), o `null` se annullato. */
export async function pickPhoto(): Promise<string | null> {
  const result = await launchImageLibraryAsync({ mediaTypes: ['images'], quality: 1 });
  if (result.canceled) return null;
  const { uri, width, height } = result.assets[0];

  const context = ImageManipulator.manipulate(uri);
  if (Math.max(width, height) > MAX) {
    context.resize(width > height ? { width: MAX } : { height: MAX });
  }
  const image = await context.renderAsync();
  const { base64 } = await image.saveAsync({
    base64: true,
    compress: 0.88,
    format: SaveFormat.WEBP,
  });
  return base64 ? `data:image/webp;base64,${base64}` : null;
}
