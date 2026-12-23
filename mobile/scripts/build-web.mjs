// Genera ../pontardeto, la web app pubblicata da GitHub Pages.
import { execSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { copyFileSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { join, relative } from 'node:path';

const OUT = '../pontardeto';
rmSync(OUT, { recursive: true, force: true });
execSync(`npx expo export -p web --output-dir ${OUT}`, {
  stdio: 'inherit',
  env: { ...process.env, WEB_BASE: '/Fantacalcio/pontardeto' },
});
rmSync(join(OUT, 'metadata.json'), { force: true });

const files = readdirSync(OUT, { recursive: true })
  .map((f) => join(OUT, f))
  .filter((f) => statSync(f).isFile())
  .sort();
const hash = createHash('sha256');
for (const f of files) hash.update(f).update(readFileSync(f));

const list = ['./', ...files.map((f) => relative(OUT, f)).filter((f) => f !== 'index.html')];
writeFileSync(
  join(OUT, 'sw.js'),
  readFileSync('scripts/sw.template.js', 'utf8')
    .replace('__VERSION__', hash.digest('hex').slice(0, 12))
    .replace('__FILES__', JSON.stringify(list)),
);
// GitHub Pages non riscrive gli indirizzi: ogni scheda ha la sua pagina.
for (const page of ['rosa', 'statistiche', 'classifiche']) {
  copyFileSync(join(OUT, 'index.html'), join(OUT, `${page}.html`));
}
