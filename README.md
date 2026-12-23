# Pontardeto

Formazioni, pagelle, statistiche e classifiche della squadra. Una sola app, per Android e iPhone.
I dati restano sul tuo telefono: niente account, funziona anche senza rete.

## Installare su iPhone

1. Apri **Safari** e vai su <https://fabiotognaa.github.io/Fantacalcio/pontardeto/>
2. Tocca **Condividi** (il quadrato con la freccia in su).
3. Scorri e tocca **Aggiungi alla schermata Home**, poi **Aggiungi**.
4. Apri l'app dalla nuova icona **Pontardeto** e usala sempre da lì.

> Non inserire dati nella pagina di Safari: l'app sulla Home ha i suoi, separati.

## Installare su Android

1. Accedi a GitHub e apri le [compilazioni dell'app](https://github.com/FabioTognaa/Fantacalcio/actions/workflows/app.yml).
2. Tocca la prima con la spunta verde. In fondo alla pagina, sotto **Artifacts**, scarica
   **Pontardeto-android**.
3. Apri lo zip scaricato e tocca **Pontardeto.apk**.
4. Se Android lo chiede, consenti l'installazione da questa origine, poi tocca **Installa**.

Per aggiornare ripeti gli stessi passi, senza disinstallare: i dati restano.

## Backup: fallo dopo ogni partita

I dati sono solo sul telefono. **Se cancelli l'app o perdi il telefono, si recuperano solo da un
backup.**

- **Salvare**: scheda **Rosa**, in fondo, **Salva backup**. Su iPhone scegli **Salva su File** e poi
  **iCloud Drive**; su Android scegli Google Drive.
- **Recuperare**: scheda **Rosa**, **Importa**, e scegli il file `pontardeto-backup-…json` più recente.
- **Hai importato il file sbagliato?** Tocca **Annulla ripristino**.

Lo stesso file serve per passare i dati da Android a iPhone, o dalla vecchia versione web.

## Per chi sviluppa

Il codice è in [`mobile/`](mobile/README.md). `pontardeto/` è generata: non modificarla a mano.
`index.html` è la vecchia versione web.
