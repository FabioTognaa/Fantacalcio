import { colors } from './theme';
import { Card, Txt } from './ui';

const isApple =
  /iPhone|iPad/.test(navigator.userAgent) ||
  (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);
const installed =
  window.matchMedia('(display-mode: standalone)').matches ||
  (navigator as { standalone?: boolean }).standalone === true;

/** Su iPhone la scheda di Safari e l'app sulla Home hanno dati separati: si avvisa prima. */
export function InstallHint() {
  if (!isApple || installed) return null;
  return (
    <Card>
      <Txt size={14} weight="800">
        Installa l’app prima di inserire i dati
      </Txt>
      <Txt size={13} color={colors.muted}>
        In Safari tocca Condividi, poi “Aggiungi alla schermata Home” e apri l’app da lì. Quello che
        scrivi in questa pagina non passa nell’app.
      </Txt>
    </Card>
  );
}
