import { getDocumentAsync } from 'expo-document-picker';
import { File, Paths } from 'expo-file-system';
import { shareAsync } from 'expo-sharing';

import { today } from '@/domain/format';

/** Apre il foglio di condivisione di sistema con il file di backup. */
export async function shareBackup(json: string): Promise<void> {
  const file = new File(Paths.cache, `calcettomanager-backup-${today()}.json`);
  file.create({ overwrite: true });
  file.writeSync(json);
  await shareAsync(file.uri, { mimeType: 'application/json', UTI: 'public.json' });
}

/** Contenuto del file scelto, o `null` se annullato. */
export async function pickBackup(): Promise<string | null> {
  // Niente filtro sul tipo: molti gestori file Android non riconoscono i .json.
  const result = await getDocumentAsync({ type: '*/*', copyToCacheDirectory: true });
  return result.canceled ? null : new File(result.assets[0].uri).text();
}
