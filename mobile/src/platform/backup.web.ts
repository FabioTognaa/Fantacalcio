import { backupName } from '@/domain/format';

import type { ShareResult } from './backup';
import { pickFile } from './pickFile.web';

/** Menu di condivisione (su iPhone: "Salva su File"); dove non c'è, scarica il file. */
export async function shareBackup(json: string): Promise<ShareResult> {
  const file = new File([json], backupName(), { type: 'application/json' });
  if (navigator.canShare?.({ files: [file] })) {
    try {
      await navigator.share({ files: [file] });
      return 'salvato';
    } catch (error) {
      if (error instanceof DOMException && error.name === 'AbortError') return 'annullato';
      throw error;
    }
  }
  const url = URL.createObjectURL(file);
  const link = document.createElement('a');
  link.href = url;
  link.download = file.name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 60_000);
  // Lascia partire il download prima della domanda di conferma.
  await new Promise((resolve) => setTimeout(resolve, 600));
  return 'sconosciuto';
}

export async function pickBackup(): Promise<string | null> {
  // Niente filtro sul tipo: iOS può mostrare i .json come non selezionabili.
  const file = await pickFile('');
  return file && file.text();
}
