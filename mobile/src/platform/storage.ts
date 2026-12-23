import { File, Paths } from 'expo-file-system';

// Un file unico nella cartella documenti: nessun limite di dimensione, a differenza
// di AsyncStorage su Android, che con le foto si riempirebbe.
const main = () => new File(Paths.document, 'calcettomanager.json');
const temp = () => new File(Paths.document, 'calcettomanager.tmp.json');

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

export function writeSaved(json: string): void {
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
