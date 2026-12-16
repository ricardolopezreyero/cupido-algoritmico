// Cupido Algorítmico · Sella el Aviso de privacidad y los Términos — RLR · _k='EYE' · 181218
// El sello es el SHA-256 del texto de cada página (lo que va dentro de <main>). Con él se prueba qué texto exacto aceptó cada quien.
//   node scripts/sellar-legal.mjs          guarda el sello de la versión vigente (public/js/legal.js → VERSION)
//   node scripts/sellar-legal.mjs revisar  comprueba que el texto publicado es el sellado (corre en cada despliegue)
// Regla: una versión que ya salió a producción no se vuelve a sellar. Se cambia VERSION, y todos aceptan una vez la nueva.
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';
const raiz = new URL('..', import.meta.url);
const lee = (r) => readFileSync(new URL(r, raiz), 'utf8');
export const sello = (pagina) => {
  const m = lee(`public/${pagina}.html`).match(/<main[^>]*>([\s\S]*?)<\/main>/); if (!m) throw new Error(`public/${pagina}.html no tiene <main>`);
  return createHash('sha256').update(m[1].replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim()).digest('hex');
};
const { VERSION, CASILLAS } = await import('../public/js/legal.js');
const { SELLOS } = await import('../src/legal-sellos.js');
const hoy = { privacidad: sello('privacidad'), terminos: sello('terminos'), casillas: createHash('sha256').update(CASILLAS.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim()).digest('hex') };
if (process.argv[2] === 'revisar') {
  const s = SELLOS[VERSION];
  for (const k of Object.keys(hoy)) if (s?.[k] !== hoy[k]) { console.error(`✗ El texto de «${k}» ya no es el que se selló como ${VERSION}. Cambia VERSION en public/js/legal.js y corre: npm run sellar`); process.exit(1); }
  for (const p of ['privacidad', 'terminos']) if (!lee(`public/${p}.html`).includes(`data-version="${VERSION}"`)) { console.error(`✗ public/${p}.html no dice data-version="${VERSION}"`); process.exit(1); }
  console.log(`  ✓ aviso, términos y casillas: el texto publicado es el sellado (${VERSION})`);
} else {
  const todo = { ...SELLOS, [VERSION]: hoy };
  writeFileSync(new URL('src/legal-sellos.js', raiz), `// Los sellos de cada versión del Aviso de privacidad y los Términos (los escribe scripts/sellar-legal.mjs; no se editan a mano) — RLR\nexport const SELLOS = ${JSON.stringify(todo, null, 2)};\n`);
  console.log('Sellado', VERSION, hoy);
}
