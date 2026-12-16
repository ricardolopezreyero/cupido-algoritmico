// Cupido Algorítmico · Pruebas del álbum: el encuadre 16:9, el lector de archivos de Instagram y Facebook, y lo que escribe la IA — RLR · _k='EYE' · 181218
import assert from 'node:assert/strict';
import { deflateRawSync } from 'node:zlib';
import { caja, encuadrar, estilo, foco, RAZON } from '../public/js/encuadre.js';
import { fechasDe, leerZip, recolectar } from '../public/js/exportado.js';
import { lecturaLimpia, marcoLimpio, medidasJpeg } from '../src/album-util.js';
let n = 0; const prueba = async (t, f) => { await f(); n++; console.log('  ✓ ' + t); };
const cerca = (a, b, t = 0.01) => assert.ok(Math.abs(a - b) < t, `${a} ≠ ${b}`);

// Un ZIP de verdad, hecho a mano: con y sin comprimir
function zip(archivos) {
  const loc = [], dir = []; let off = 0;
  for (const { ruta, datos, crudo, cifrado } of archivos) {
    const nom = Buffer.from(ruta), d = Buffer.from(datos), c = crudo ? d : deflateRawSync(d), l = Buffer.alloc(30), h = Buffer.alloc(46);
    l.writeUInt32LE(0x04034b50, 0); l.writeUInt16LE(crudo ? 0 : 8, 8); l.writeUInt32LE(c.length, 18); l.writeUInt32LE(d.length, 22); l.writeUInt16LE(nom.length, 26);
    h.writeUInt32LE(0x02014b50, 0); h.writeUInt16LE(cifrado ? 1 : 0, 8); h.writeUInt16LE(crudo ? 0 : 8, 10); h.writeUInt16LE(((2026 - 1980) << 9) | (5 << 5) | 20, 14); h.writeUInt32LE(c.length, 20); h.writeUInt32LE(d.length, 24); h.writeUInt16LE(nom.length, 28); h.writeUInt32LE(off, 42);
    loc.push(l, nom, c); dir.push(h, nom); off += 30 + nom.length + c.length;
  }
  const d = Buffer.concat(dir), e = Buffer.alloc(22); e.writeUInt32LE(0x06054b50, 0); e.writeUInt16LE(archivos.length, 8); e.writeUInt16LE(archivos.length, 10); e.writeUInt32LE(d.length, 12); e.writeUInt32LE(off, 16);
  return new File([Buffer.concat([...loc, d, e])], 'instagram.zip', { type: 'application/zip' });
}
const foto = (x) => Buffer.alloc(20000, x);

console.log('Álbum');
await prueba('el cuadro siempre es 16:9 y nunca se sale de la foto', () => {
  for (const [w, h] of [[3000, 4000], [4000, 3000], [1080, 1920], [1000, 1000], [4000, 900]]) for (const m of [{ x: 0, y: 0, z: 1 }, { x: 1, y: 1, z: 4 }, { x: 0.5, y: 0.3, z: 2 }, null]) {
    const c = caja(w, h, m); cerca(c.w / c.h, RAZON); assert.ok(c.x >= -1e-6 && c.y >= -1e-6 && c.x + c.w <= w + 1e-6 && c.y + c.h <= h + 1e-6);
  }
});
await prueba('foto vertical con la cara arriba: el cuadro la incluye completa', () => {
  const cara = [0.42, 0.15, 0.58, 0.27], m = encuadrar(1080, 1920, [cara]), c = caja(1080, 1920, m);
  assert.equal(m.modo, 'llenar'); assert.ok(c.y <= cara[1] * 1920 && c.y + c.h >= cara[3] * 1920);
});
await prueba('selfie de cerca: no se corta, va completa con fondo', () => assert.equal(encuadrar(1080, 1920, [[0.2, 0.2, 0.8, 0.65]]).modo, 'completa'));
await prueba('grupo: caben todas las caras', () => {
  const cs = [[0.1, 0.4, 0.2, 0.47], [0.5, 0.38, 0.6, 0.46], [0.8, 0.42, 0.9, 0.49]], m = encuadrar(3000, 4000, cs), c = caja(3000, 4000, m);
  for (const q of cs) assert.ok(m.modo === 'completa' || (c.y <= q[1] * 4000 && c.y + c.h >= q[3] * 4000));
});
await prueba('sin caras, manda lo principal; si no cabe, va completa', () => {
  const m = encuadrar(1000, 1500, [], [0.2, 0.6, 0.8, 0.9]); assert.equal(m.modo, 'llenar'); assert.ok(m.y > 0.6);
  assert.equal(encuadrar(1000, 1500, [], [0.1, 0.05, 0.9, 0.95]).modo, 'completa'); assert.equal(encuadrar(1000, 1500, []).modo, 'llenar');
});
await prueba('si la IA no contestó, una foto vertical no se recorta', () => { assert.equal(encuadrar(1000, 1500).modo, 'completa'); assert.equal(encuadrar(1080, 1920, undefined, undefined).modo, 'completa'); assert.equal(encuadrar(4000, 3000).modo, 'llenar'); });
await prueba('lo que ya es 16:9 no se mueve', () => { const m = encuadrar(1920, 1080, [[0.8, 0.1, 0.9, 0.3]]); assert.deepEqual([m.modo, m.x, m.y, m.z], ['llenar', 0.5, 0.5, 1]); });
await prueba('el círculo del menú encuentra la cara', () => { assert.equal(foco(1920, 1080, { modo: 'llenar', x: 0.5, y: 0.5, z: 1, cara: [0.5, 0.3] }), 50); assert.equal(foco(1920, 1080, { modo: 'llenar', x: 0.5, y: 0.5, z: 1, cara: [0.95, 0.3] }), 100); assert.equal(foco(1920, 1080, { modo: 'llenar' }), null); });
await prueba('el mismo cuadro dicho en CSS', () => assert.equal(estilo(1920, 1080, { modo: 'llenar', x: 0.5, y: 0.5, z: 2 }), 'left:-50.000%;top:-50.000%;width:200.000%;height:200.000%'));
await prueba('un marco raro se corrige', () => assert.deepEqual(marcoLimpio({ modo: 'x', x: 9, y: 'hola', z: 99, cara: [2, -1] }), { modo: 'llenar', x: 1, y: 0.5, z: 4, cara: [1, 0] }));
await prueba('se lee el ZIP, comprimido y sin comprimir', async () => {
  const l = await leerZip(zip([{ ruta: 'a/ñandú.txt', datos: 'hola '.repeat(50) }, { ruta: 'b.txt', datos: 'tal cual', crudo: true }]));
  assert.equal(l[0].ruta, 'a/ñandú.txt'); assert.equal(await (await l[0].blob()).text(), 'hola '.repeat(50)); assert.equal(await (await l[1].blob()).text(), 'tal cual');
});
await prueba('un archivo que no es ZIP se dice con palabras, no se truena', () => assert.rejects(leerZip(new File([foto(1)], 'x.zip')), /no se pudo abrir/));
await prueba('un ZIP cortado a la mitad tampoco truena', async () => { const z = zip([{ ruta: 'a.txt', datos: foto(3), crudo: true }]); await assert.rejects(leerZip(new File([(await z.arrayBuffer()).slice(9000)], 'x.zip')), /no se pudo abrir/); });
await prueba('Instagram: lo tuyo entra por fecha; mensajes, iconos y cifrados no', async () => {
  const json = JSON.stringify([{ media: [{ uri: 'media/posts/202601/uno.jpg', creation_timestamp: 1767600000 }] }, { creation_timestamp: 1780000000, media: [{ uri: 'media/posts/202605/dos.jpg' }] }]);
  const l = await recolectar([zip([
    { ruta: 'your_instagram_activity/media/posts_1.json', datos: json }, { ruta: 'media/posts/202601/uno.jpg', datos: foto(1), crudo: true }, { ruta: 'media/posts/202605/dos.jpg', datos: foto(2), crudo: true },
    { ruta: 'media/reels/202603/tres.mp4', datos: foto(3), crudo: true }, { ruta: 'your_instagram_activity/messages/inbox/alguien_1/photos/ajena.jpg', datos: foto(4), crudo: true },
    { ruta: 'files/icono.png', datos: 'x', crudo: true }, { ruta: 'media/posts/202601/chica.png', datos: 'x', crudo: true }, { ruta: 'media/posts/202601/cifrada.jpg', datos: foto(5), crudo: true, cifrado: true },
  ])]);
  assert.deepEqual(l.map((x) => x.nombre), ['dos.jpg', 'tres.mp4', 'uno.jpg']); assert.deepEqual(l.map((x) => x.tipo), ['foto', 'video', 'foto']); assert.equal(l[0].fecha, 1780000000000); assert.equal((await l[0].blob()).type, 'image/jpeg');
});
await prueba('Facebook: las fechas salen de su JSON, con otra forma', () => {
  const m = fechasDe({ photos_v2: [{ uri: 'your_facebook_activity/posts/media/album/77.jpg', creation_timestamp: 1700000000 }], attachments: [{ data: [{ media: { uri: 'posts/media/x/88.jpg', media_metadata: { photo_metadata: { exif_data: [{ taken_timestamp: 1 }] } }, creation_timestamp: 1600000000 } }] }] });
  assert.equal(m.get('77.jpg'), 1700000000000); assert.equal(m.get('88.jpg'), 1600000000000);
});
await prueba('lo que escribe la IA se limpia y se acota', () => {
  const r = lecturaLimpia({ alt: ' Una  persona\n en la playa ', detalle: '', etiquetas: ['Playa', 'playa', '', 'Perro'], cuidado: 'lo que sea' });
  assert.deepEqual(r, { alt: 'Una persona en la playa', detalle: ' Una  persona\n en la playa '.replace(/\s+/g, ' ').trim(), etiquetas: ['playa', 'perro'], cuidado: null });
  assert.equal(lecturaLimpia(null), null); assert.equal(lecturaLimpia({ alt: 'x', cuidado: 'desnudo' }).cuidado, 'desnudo');
});
await prueba('el servidor mide el JPEG por su cabecera', () => {
  const j = new Uint8Array([0xff, 0xd8, 0xff, 0xe0, 0, 4, 0, 0, 0xff, 0xc0, 0, 17, 8, 1080 >> 8, 1080 & 255, 1920 >> 8, 1920 & 255, 3, 0, 0]);
  assert.deepEqual(medidasJpeg(j), { alto: 1080, ancho: 1920 }); assert.equal(medidasJpeg(new Uint8Array([1, 2, 3])), null);
});
console.log(`Álbum: ${n} pruebas bien`);
// RLR
