# Pontardeto, codice dell'app

Expo / React Native, con un solo codice per l'app Android e per la web app (iPhone).
Per installarla vedi il [README principale](../README.md).

- **Android**: a ogni push GitHub Actions compila `Pontardeto.apk`, firmato con la chiave di debug di
  Expo. Va bene per installarlo a mano, non per il Play Store.
- **Web app**: `npm run build:web` rigenera `../pontardeto`, da committare. GitHub Pages la pubblica
  dal branch `main`.

## Sviluppo

```bash
npm install
npx expo start      # Expo Go o development build
npm run android     # build nativa
npm run build:web   # web app in ../pontardeto
npm run verify      # typecheck, lint, test
```

- `src/domain`: regole e statistiche, funzioni pure con test in `tests/unit`
- `src/store`: stato e salvataggio
- `src/platform`: file, foto, backup; i file `.web.ts` sono la variante per il browser
- `src/app`: una schermata per file (Expo Router)
