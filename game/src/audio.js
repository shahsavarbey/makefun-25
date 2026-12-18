export function createAudio() {
  let ctx = null;
  let enabled = true;

  function ensureCtx() {
    if (!enabled) return null;
    try {
      if (!ctx) {
        const AudioContext = window.AudioContext || window.webkitAudioContext;
        if (AudioContext) {
          ctx = new AudioContext();
        }
      }
      if (ctx && ctx.state === 'suspended') {
        ctx.resume();
      }
      return ctx;
    } catch (e) {
      return null;
    }
  }

  function tone(freq, type, seconds, volume, delay, slideTo) {
    try {
      const ac = ensureCtx();
      if (!ac) return;
      const startTime = ac.currentTime + (delay || 0);
      const osc = ac.createOscillator();
      const gain = ac.createGain();

      osc.type = type || 'sine';
      osc.frequency.setValueAtTime(freq, startTime);
      if (typeof slideTo === 'number') {
        osc.frequency.exponentialRampToValueAtTime(Math.max(1, slideTo), startTime + seconds);
      }

      gain.gain.setValueAtTime(Math.max(0.0001, volume || 0.1), startTime);
      gain.gain.exponentialRampToValueAtTime(0.0001, startTime + seconds);

      osc.connect(gain);
      gain.connect(ac.destination);

      osc.start(startTime);
      osc.stop(startTime + seconds);
    } catch (e) {
      // Ignore audio failures
    }
  }

  function noiseBurst(seconds, volume, delay) {
    try {
      const ac = ensureCtx();
      if (!ac) return;
      const startTime = ac.currentTime + (delay || 0);
      const bufferSize = ac.sampleRate * seconds;
      const buffer = ac.createBuffer(1, bufferSize, ac.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        data[i] = Math.random() * 2 - 1;
      }

      const noise = ac.createBufferSource();
      noise.buffer = buffer;

      const filter = ac.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(800, startTime);
      filter.frequency.exponentialRampToValueAtTime(100, startTime + seconds);

      const gain = ac.createGain();
      gain.gain.setValueAtTime(Math.max(0.0001, volume || 0.1), startTime);
      gain.gain.exponentialRampToValueAtTime(0.0001, startTime + seconds);

      noise.connect(filter);
      filter.connect(gain);
      gain.connect(ac.destination);

      noise.start(startTime);
      noise.stop(startTime + seconds);
    } catch (e) {
      // Ignore audio failures
    }
  }

  return {
    start() {
      ensureCtx();
    },
    click() {
      if (!enabled) return;
      tone(600, 'sine', 0.05, 0.08, 0, 800);
    },
    play() {
      if (!enabled) return;
      tone(330, 'triangle', 0.08, 0.1, 0, 440);
      tone(440, 'triangle', 0.12, 0.12, 0.06, 660);
    },
    attack() {
      if (!enabled) return;
      tone(120, 'square', 0.15, 0.15, 0, 40);
      noiseBurst(0.12, 0.1, 0.02);
    },
    hit() {
      if (!enabled) return;
      noiseBurst(0.2, 0.15, 0);
      tone(220, 'square', 0.15, 0.1, 0, 80);
    },
    draw() {
      if (!enabled) return;
      tone(400, 'sine', 0.08, 0.08, 0, 500);
      tone(500, 'sine', 0.08, 0.08, 0.06, 650);
      tone(650, 'sine', 0.1, 0.08, 0.12, 850);
    },
    combo() {
      if (!enabled) return;
      tone(523.25, 'triangle', 0.1, 0.12, 0);
      tone(659.25, 'triangle', 0.1, 0.12, 0.08);
      tone(783.99, 'triangle', 0.2, 0.15, 0.16);
    },
    win() {
      if (!enabled) return;
      tone(440, 'triangle', 0.12, 0.12, 0);
      tone(554.37, 'triangle', 0.12, 0.12, 0.1);
      tone(659.25, 'triangle', 0.12, 0.12, 0.2);
      tone(880, 'triangle', 0.15, 0.15, 0.3);
      tone(1108.73, 'triangle', 0.3, 0.18, 0.42);
    },
    loss() {
      if (!enabled) return;
      tone(350, 'sawtooth', 0.2, 0.12, 0, 250);
      tone(280, 'sawtooth', 0.2, 0.12, 0.18, 200);
      tone(220, 'sawtooth', 0.35, 0.15, 0.36, 140);
    },
    toggle() {
      enabled = !enabled;
      if (!enabled && ctx) {
        try {
          ctx.suspend();
        } catch (e) {}
      } else if (enabled) {
        ensureCtx();
      }
      return enabled;
    },
    isOn() {
      return enabled;
    }
  };
}
