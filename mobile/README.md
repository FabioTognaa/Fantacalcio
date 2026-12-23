# CalcettoManager, app nativa

Versione Expo / React Native di `../index.html`. I dati restano sul telefono e i backup `.json`
sono intercambiabili con la versione web.

## Installare

A ogni push GitHub Actions ("App nativa") compila due pacchetti, scaricabili in fondo alla pagina
dell'esecuzione, alla voce Artifacts.

- **Android**: estrai lo zip, apri `CalcettoManager.apk` sul telefono e consenti l'installazione da
  questa origine.
- **iPhone, da Mac con Xcode**: collega il telefono e lancia `npx expo run:ios --device --configuration Release`,
  scegliendo il tuo Apple ID come team. Con un Apple ID gratuito l'app scade dopo 7 giorni e va
  reinstallata; con Apple Developer Program dura un anno e si può usare TestFlight.
- **iPhone, senza Xcode**: il file `.ipa` non è firmato, va installato con uno strumento che lo firma
  con il tuo Apple ID.

L'APK è firmato con la chiave di debug di Expo: va bene per installarlo a mano, non per il Play Store.

## Sviluppo

```bash
npm install
npx expo start      # Expo Go o development build
npm run android     # build nativa
npm run verify      # typecheck, lint, test
```

- `src/domain`: regole e statistiche, funzioni pure con test in `tests/unit`
- `src/store`: stato e salvataggio
- `src/platform`: file, foto, backup
- `src/app`: una schermata per file (Expo Router)
