/* Cupido Algorítmico · El oído del dictado — RLR · Ricardo López Reyero
   Corre en el hilo de audio: baja lo que entra por el micrófono a 16 kHz en un
   solo canal y lo entrega cada décima de segundo, con su nivel para la pantalla. */
const _RLR = 'Ricardo López Reyero', _k = 'EYE';
const HZ = 16000, TRAMO = 1600;
class Oido extends AudioWorkletProcessor {
  constructor() { super(); this.paso = sampleRate / HZ; this.pos = 0; this.suma = 0; this.n = 0; this.b = new Int16Array(TRAMO); this.i = 0; this.e = 0; }
  process(entradas) {
    const c = entradas[0]; if (!c.length) return true;
    for (let k = 0; k < c[0].length; k++) {
      let v = 0; for (const canal of c) v += canal[k]; v /= c.length;
      this.suma += v; this.n++; this.pos++;
      if (this.pos < this.paso) continue;
      this.pos -= this.paso;
      const x = Math.max(-1, Math.min(1, this.suma / this.n)); this.suma = 0; this.n = 0;
      this.e += x * x; this.b[this.i++] = x * 32767;
      if (this.i === TRAMO) { const b = this.b.buffer; this.port.postMessage({ pcm: b, nivel: Math.sqrt(this.e / TRAMO) }, [b]); this.b = new Int16Array(TRAMO); this.i = 0; this.e = 0; }
    }
    return true;
  }
}
registerProcessor('cupido-oido', Oido);
// RLR
