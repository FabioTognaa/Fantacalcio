import { getDocumentAsync } from 'expo-document-picker';
import { File, Paths } from 'expo-file-system';
import { shareAsync } from 'expo-sharing';

import { backupName } from '@/domain/format';

/** `sconosciuto`: il sistema non dice se il file è stato salvato davvero. */
export type ShareResult = 'salvato' | 'annullato' | 'sconosciuto';

/** Apre il foglio di condivisione di sistema con il file di backup. */
export async function shareBackup(json: string): Promise<ShareResult> {
  const file = new File(Paths.cache, backupName());
  file.create({ overwrite: true });
  file.writeSync(json);
  await shareAsync(file.uri, { mimeType: 'application/json', UTI: 'public.json' });
  return 'sconosciuto';
}

/** Contenuto del file scelto, o `null` se annullato. */
export async function pickBackup(): Promise<string | null> {
  // Niente filtro sul tipo: molti gestori file Android non riconoscono i .json.
  const result = await getDocumentAsync({ type: '*/*', copyToCacheDirectory: true });
  return result.canceled ? null : new File(result.assets[0].uri).text();
}
