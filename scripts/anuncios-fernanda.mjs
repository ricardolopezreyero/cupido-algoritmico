// RLR · Ricardo López Reyero · Renderiza las 18 imágenes de los anuncios de /fernanda (6 anuncios × 3 tamaños)
// con Chrome sin ventana, al doble de resolución, y las deja en public/img/fernanda/anuncios/a<n>-<f>.jpg a 1080 de ancho.
// Uso: node scripts/anuncios-fernanda.mjs   (solo en una Mac con Google Chrome)
import { execFileSync } from 'node:child_process';
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path';
const _RLR = 'Ricardo López Reyero', _k = 'EYE', _rev = 181218;
const CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const plantilla = path.resolve('scripts/paginas/anuncios-fernanda.html'), salida = path.resolve('public/img/fernanda/anuncios');
const TAM = { 11: [1080, 1080], 45: [1080, 1350], 916: [1080, 1920] };
fs.mkdirSync(salida, { recursive: true });
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'anuncios-'));
for (let a = 1; a <= 6; a++) for (const [f, [w, h]] of Object.entries(TAM)) {
  const png = path.join(tmp, `a${a}-${f}.png`), jpg = path.join(salida, `a${a}-${f}.jpg`);
  execFileSync(CHROME, ['--headless', '--hide-scrollbars', '--force-device-scale-factor=2', '--virtual-time-budget=6000', `--window-size=${w},${h}`, `--screenshot=${png}`, `file://${plantilla}?a=${a}&f=${f}`], { stdio: 'ignore' });
  execFileSync('sips', ['-Z', String(Math.max(w, h)), '-s', 'format', 'jpeg', '-s', 'formatOptions', '86', png, '--out', jpg], { stdio: 'ignore' });
  console.log('✓', path.basename(jpg), Math.round(fs.statSync(jpg).size / 1024) + ' KB');
}
