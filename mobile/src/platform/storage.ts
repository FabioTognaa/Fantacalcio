import { File, Paths } from 'expo-file-system';

// Un file unico nella cartella documenti: nessun limite di dimensione, a differenza
// di AsyncStorage su Android, che con le foto si riempirebbe.
const main = () => new File(Paths.document, 'calcettomanager.json');
const copy = () => new File(Paths.document, 'calcettomanager.prima-del-ripristino.json');
const temp = () => new File(Paths.document, 'calcettomanager.tmp.json');

/** Su disco la lettura è immediata: niente da aspettare, a differenza del browser. */
export const pending: Promise<void> | null = null;

/** Contenuti salvati, dal più affidabile: il temporaneo serve se l'app è morta durante lo scambio. */
export function readSaved(): string[] {
  return [main(), temp()].flatMap((file) => {
    try {
      return file.exists ? [file.textSync()] : [];
    } catch {
      return [];
    }
  });
}

export function writeSaved(json: string): void | Promise<void> {
  const file = temp();
  if (!file.exists) file.create();
  file.writeSync(json);
  file.moveSync(main(), { overwrite: true });
}

/** Mette da parte un file illeggibile invece di sovrascriverlo. */
export function quarantineSaved(): void {
  const file = main();
  if (file.exists) {
    file.moveSync(new File(Paths.document, `calcettomanager.rotto-${Date.now()}.json`));
  }
}

/** Dati messi da parte prima di importare un backup. */
export function readCopy(): string | null {
  try {
    return copy().exists ? copy().textSync() : null;
  } catch {
    return null;
  }
}

export function writeCopy(json: string): void | Promise<void> {
  const file = copy();
  file.create({ overwrite: true });
  file.writeSync(json);
}

/** Solo il browser può avere due finestre aperte sugli stessi dati. */
export function onExternalSave(_listener: () => void): void {}
