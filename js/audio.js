// Módulo de audio y efectos sonoros utilizando Web Audio API (100% nativo)
const StoreAudio = {
  enabled: true,
  audioCtx: null,

  init() {
    // Inicializar AudioContext en el primer gesto del usuario
    if (!this.audioCtx && (window.AudioContext || window.webkitAudioContext)) {
      const AudioCtxClass = window.AudioContext || window.webkitAudioContext;
      this.audioCtx = new AudioCtxClass();
    }
  },

  playTone(freq, type, duration, delay = 0, volume = 0.15) {
    if (!this.enabled) return;
    try {
      this.init();
      if (!this.audioCtx) return;
      if (this.audioCtx.state === 'suspended') {
        this.audioCtx.resume();
      }

      const osc = this.audioCtx.createOscillator();
      const gain = this.audioCtx.createGain();

      osc.type = type;
      osc.frequency.setValueAtTime(freq, this.audioCtx.currentTime + delay);

      gain.gain.setValueAtTime(volume, this.audioCtx.currentTime + delay);
      gain.gain.exponentialRampToValueAtTime(0.0001, this.audioCtx.currentTime + delay + duration);

      osc.connect(gain);
      gain.connect(this.audioCtx.destination);

      osc.start(this.audioCtx.currentTime + delay);
      osc.stop(this.audioCtx.currentTime + delay + duration);
    } catch (e) {
      // Audio no permitido o silenciado
    }
  },

  // Bip rápido de lector de código de barras
  beep() {
    this.playTone(1800, 'sine', 0.08, 0, 0.12);
  },

  // Sonido de venta completada / caja registradora 'ka-ching'
  success() {
    this.playTone(987.77, 'triangle', 0.1, 0, 0.15); // B5
    this.playTone(1318.51, 'triangle', 0.12, 0.08, 0.18); // E6
    this.playTone(1975.53, 'sine', 0.25, 0.16, 0.2); // B6
  },

  // Sonido de alerta / error / stock bajo
  alert() {
    this.playTone(320, 'sawtooth', 0.12, 0, 0.1);
    this.playTone(280, 'sawtooth', 0.2, 0.1, 0.12);
  },

  toggle() {
    this.enabled = !this.enabled;
    return this.enabled;
  }
};
