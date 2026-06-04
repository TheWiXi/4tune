/* ============================================================
   4Tune · Motor de audio (Web Audio API)
   ------------------------------------------------------------
   LIBRERÍA PERMITIDA POR LA RÚBRICA (solo adquisición y salida):
   - Captura del micrófono: navigator.mediaDevices.getUserMedia.
   - AudioContext / AnalyserNode: nodos nativos del navegador.

   El AnalyserNode ofrece una FFT nativa muy rápida que usamos
   ÚNICAMENTE para DIBUJAR el espectro del afinador a 60 fps
   (getByteFrequencyData). La DETECCIÓN de la nota NO depende de
   ella: se calcula con nuestro propio código en src/dsp/pitch.js.

   También sintetiza un "tono demo" con armónicos para el modo
   Aprendizaje cuando no se usa micrófono.

   Expone un singleton: FourTune
   ============================================================ */

import { detectPitch as detectPitchDSP } from '../dsp/pitch.js';
import { freqToNote, noteToFreq, NOTE_NAMES, A4 } from '../dsp/notes.js';

let ctx = null;
let analyser = null;
let micStream = null;
let micSource = null;
let synthOscs = [];
let synthGain = null;
let source = 'none'; // 'mic' | 'synth' | 'none'
let timeBuf = null;
let byteFreq = null;
let floatFreq = null;
let lastProcMs = 0;
let synthConfig = { freq: 440, harmonics: [1, 0.55, 0.35, 0.22], noise: 0 };
let noiseNode = null, noiseGain = null;

function ensureCtx() {
  if (!ctx) {
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    analyser = ctx.createAnalyser();
    analyser.fftSize = 4096;
    analyser.smoothingTimeConstant = 0.78;
    analyser.minDecibels = -100;
    analyser.maxDecibels = -10;
    timeBuf = new Float32Array(analyser.fftSize);
    byteFreq = new Uint8Array(analyser.frequencyBinCount);
    floatFreq = new Float32Array(analyser.frequencyBinCount);
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function disconnectSource() {
  try { if (micSource) micSource.disconnect(); } catch (e) {}
  stopSynth();
  source = 'none';
}

function stopSynth() {
  synthOscs.forEach(o => { try { o.stop(); o.disconnect(); } catch (e) {} });
  synthOscs = [];
  if (synthGain) { try { synthGain.disconnect(); } catch (e) {} synthGain = null; }
  if (noiseNode) { try { noiseNode.stop(); noiseNode.disconnect(); } catch (e) {} noiseNode = null; }
  if (noiseGain) { try { noiseGain.disconnect(); } catch (e) {} noiseGain = null; }
}

async function initMic() {
  ensureCtx();
  if (source === 'mic' && micStream && micStream.active) return { ok: true };
  disconnectSource();
  try {
    micStream = await navigator.mediaDevices.getUserMedia({
      audio: { echoCancellation: false, autoGainControl: false, noiseSuppression: false },
    });
    micSource = ctx.createMediaStreamSource(micStream);
    micSource.connect(analyser);
    source = 'mic';
    return { ok: true };
  } catch (err) {
    source = 'none';
    return { ok: false, error: err && err.name ? err.name : 'error' };
  }
}

function startSynth(cfg) {
  ensureCtx();
  disconnectSource();
  synthConfig = Object.assign({ freq: 440, harmonics: [1, 0.55, 0.35, 0.22], noise: 0 }, cfg || {});
  synthGain = ctx.createGain();
  synthGain.gain.value = 0.0001;
  synthGain.connect(analyser);
  synthGain.gain.exponentialRampToValueAtTime(0.16, ctx.currentTime + 0.06);

  synthConfig.harmonics.forEach((amp, i) => {
    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.value = synthConfig.freq * (i + 1);
    const g = ctx.createGain();
    g.gain.value = amp;
    osc.connect(g); g.connect(synthGain);
    osc.start();
    synthOscs.push(osc);
  });

  if (synthConfig.noise > 0) addNoise(synthConfig.noise);
  source = 'synth';
}

function addNoise(level) {
  const bufferSize = 2 * ctx.sampleRate;
  const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < bufferSize; i++) data[i] = Math.random() * 2 - 1;
  noiseNode = ctx.createBufferSource();
  noiseNode.buffer = buffer; noiseNode.loop = true;
  noiseGain = ctx.createGain();
  noiseGain.gain.value = level * 0.12;
  noiseNode.connect(noiseGain); noiseGain.connect(synthGain);
  noiseNode.start();
}

function updateSynth(cfg) {
  if (source !== 'synth') { startSynth(cfg); return; }
  if (cfg.freq != null) {
    synthConfig.freq = cfg.freq;
    synthOscs.forEach((o, i) => { o.frequency.setTargetAtTime(cfg.freq * (i + 1), ctx.currentTime, 0.02); });
  }
}

function stop() {
  disconnectSource();
  if (micStream) { micStream.getTracks().forEach(t => t.stop()); micStream = null; }
}

/* ---------- lectores de datos ---------- */
function getTimeDomain() {
  if (!analyser) return new Float32Array(0);
  analyser.getFloatTimeDomainData(timeBuf);
  return timeBuf;
}
function getByteFrequency() {
  if (!analyser) return new Uint8Array(0);
  analyser.getByteFrequencyData(byteFreq);
  return byteFreq;
}
function getFloatFrequency() {
  if (!analyser) return new Float32Array(0);
  analyser.getFloatFrequencyData(floatFreq);
  return floatFreq;
}
function getRMS() {
  if (!analyser) return 0;
  analyser.getFloatTimeDomainData(timeBuf);
  let sum = 0;
  for (let i = 0; i < timeBuf.length; i++) sum += timeBuf[i] * timeBuf[i];
  return Math.sqrt(sum / timeBuf.length);
}

/* ---------- detección de tono: delega en NUESTRO DSP ---------- */
function detectPitch() {
  if (!analyser) return null;
  const t0 = performance.now();
  analyser.getFloatTimeDomainData(timeBuf);
  const res = detectPitchDSP(timeBuf, ctx.sampleRate);
  lastProcMs = performance.now() - t0;
  return res;
}

/* ---------- helpers de espectro ---------- */
function binToFreq(bin) { return ctx ? (bin * ctx.sampleRate) / analyser.fftSize : 0; }
function freqToBin(f) { return ctx ? Math.round((f * analyser.fftSize) / ctx.sampleRate) : 0; }

export const FourTune = {
  ensureCtx, initMic, startSynth, updateSynth, stopSynth, stop, disconnectSource,
  getTimeDomain, getByteFrequency, getFloatFrequency, getRMS, detectPitch,
  freqToNote, noteToFreq, binToFreq, freqToBin, NOTE_NAMES, A4,
  get source() { return source; },
  get sampleRate() { return ctx ? ctx.sampleRate : 48000; },
  get fftSize() { return analyser ? analyser.fftSize : 4096; },
  set fftSize(v) {
    if (analyser) {
      analyser.fftSize = v;
      timeBuf = new Float32Array(analyser.fftSize);
      byteFreq = new Uint8Array(analyser.frequencyBinCount);
      floatFreq = new Float32Array(analyser.frequencyBinCount);
    }
  },
  get binCount() { return analyser ? analyser.frequencyBinCount : 2048; },
  get lastProcMs() { return lastProcMs; },
  get ctx() { return ctx; },
  get analyser() { return analyser; },
};
